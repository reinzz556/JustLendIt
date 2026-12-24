import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";

const inputSchema = z.object({
  decision: z.enum(["ACCEPT", "REJECT"]),
  reason: z
    .string()
    .trim()
    .min(5, "Tulis alasan penolakan minimal 5 karakter.")
    .max(500)
    .optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const { id } = await params;
  try {
    const parsed = inputSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Keputusan tidak valid." },
        { status: 400 },
      );
    }
    const { decision, reason } = parsed.data;
    if (decision === "REJECT" && !reason) {
      return NextResponse.json(
        { error: "Tulis alasan penolakan terlebih dahulu." },
        { status: 400 },
      );
    }
    const claim = await db.questClaim.findFirst({
      where: { questId: id, status: "PENDING" },
      orderBy: { claimedAt: "desc" },
      include: { quest: true, item: true },
    });
    if (!claim || claim.quest.requesterId !== u.id) {
      return NextResponse.json(
        { error: "Tawaran Quest tidak ditemukan." },
        { status: 404 },
      );
    }

    if (decision === "REJECT") {
      const rejectedReason = reason!;
      const now = new Date();
      const nextExpiry =
        claim.quest.expiresAt > now
          ? claim.quest.expiresAt
          : new Date(now.getTime() + 7 * 86400_000);
      await db.$transaction(async (tx) => {
        await tx.questClaim.update({
          where: { id: claim.id },
          data: { status: "REJECTED", rejectionReason: rejectedReason },
        });
        await tx.quest.update({
          where: { id },
          data: { status: "OPEN", expiresAt: nextExpiry },
        });
        await tx.item.updateMany({
          where: { id: claim.itemId, status: "RESERVED" },
          data: { status: "AVAILABLE" },
        });
        await tx.chatMessage.create({
          data: {
            claimId: claim.id,
            senderId: u.id,
            kind: "SYSTEM",
            body: `Penawaran ditolak. Alasan: ${rejectedReason}`,
          },
        });
        await tx.notification.create({
          data: {
            userId: claim.lenderId,
            title: "Tawaran barang ditolak",
            message: `Peminta menolak tawaran "${claim.item.name}" dengan alasan: ${rejectedReason}. Quest kembali dibuka untuk umum.`,
            type: "QUEST_REJECTED",
            link: `/chat/${claim.id}`,
          },
        });
      });
      return NextResponse.json({ ok: true, status: "OPEN" });
    }

    const meetingAgreed = claim.meetingStatus === "AGREED";
    const nextStatus = meetingAgreed ? "MEETING_SCHEDULED" : "ACCEPTED";
    await db.$transaction(async (tx) => {
      const moved = await tx.quest.updateMany({
        where: { id, status: "CLAIMED" },
        data: { status: nextStatus },
      });
      if (!moved.count) throw new Error("stale");
      await tx.questClaim.update({
        where: { id: claim.id },
        data: { status: "ACCEPTED", approvedAt: new Date() },
      });
      await tx.transaction.create({
        data: {
          questId: id,
          itemId: claim.itemId,
          borrowerId: u.id,
          lenderId: claim.lenderId,
          startDate: claim.quest.startDate,
          expectedReturnDate: claim.quest.returnDate,
          status: nextStatus,
          events: { create: { actorId: u.id, eventType: "APPROVED" } },
        },
      });
      await tx.chatMessage.create({
        data: {
          claimId: claim.id,
          senderId: u.id,
          kind: "SYSTEM",
          body: meetingAgreed
            ? `Tawaran "${claim.item.name}" disetujui. Titik kumpul sudah disepakati.`
            : `Tawaran "${claim.item.name}" disetujui. Lanjutkan diskusi untuk menentukan titik kumpul dan serah terima.`,
        },
      });
      await tx.notification.create({
        data: {
          userId: claim.lenderId,
          title: "Quest diterima",
          message: `Peminjam menerima tawaran "${claim.item.name}". Buka chat untuk menyepakati titik kumpul.`,
          type: "QUEST_ACCEPTED",
          link: `/chat/${claim.id}`,
        },
      });
    });
    return NextResponse.json({ ok: true, status: nextStatus }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Keputusan tidak valid."
            : "Keputusan tidak dapat diproses. Muat ulang Quest.",
      },
      { status: 409 },
    );
  }
}
