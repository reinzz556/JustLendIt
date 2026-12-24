import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
const eventSchema = z.object({
  event: z.enum([
    "HANDOVER_CONFIRM",
    "REQUEST_RETURN",
    "RETURN_CONFIRM",
    "OPEN_DISPUTE",
  ]),
  description: z.string().trim().min(5).max(1000).optional(),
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
    const d = eventSchema.parse(await req.json());
    const tx0 = await db.transaction.findFirst({
      where: { id, OR: [{ borrowerId: u.id }, { lenderId: u.id }] },
    });
    if (!tx0)
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan." },
        { status: 404 },
      );
    await db.$transaction(async (tx) => {
      const t = await tx.transaction.findUnique({
        where: { id },
        include: { events: true },
      });
      if (!t) throw new Error("missing");
      const other = t.borrowerId === u.id ? t.lenderId : t.borrowerId;
      if (d.event === "HANDOVER_CONFIRM") {
        if (!["ACCEPTED", "MEETING_SCHEDULED"].includes(t.status))
          throw new Error("state");
        if (
          t.events.some(
            (e) => e.eventType === "HANDOVER_CONFIRM" && e.actorId === u.id,
          )
        )
          return;
        await tx.transactionEvent.create({
          data: {
            transactionId: id,
            actorId: u.id,
            eventType: "HANDOVER_CONFIRM",
          },
        });
        const confirmed = t.events
          .filter((e) => e.eventType === "HANDOVER_CONFIRM")
          .some((e) => e.actorId === other);
        if (confirmed) {
          await tx.transaction.update({
            where: { id },
            data: { status: "BORROWED" },
          });
          await tx.quest.update({
            where: { id: t.questId },
            data: { status: "IN_PROGRESS" },
          });
          await tx.item.update({
            where: { id: t.itemId },
            data: { status: "BORROWED" },
          });
        }
      } else if (d.event === "REQUEST_RETURN") {
        if (u.id !== t.borrowerId || t.status !== "BORROWED")
          throw new Error("state");
        await tx.transaction.update({
          where: { id },
          data: { status: "RETURN_REQUESTED" },
        });
        await tx.quest.update({
          where: { id: t.questId },
          data: { status: "RETURN_PENDING" },
        });
        await tx.transactionEvent.create({
          data: {
            transactionId: id,
            actorId: u.id,
            eventType: d.event,
            metadata: d.description,
          },
        });
        await tx.notification.create({
          data: {
            userId: t.lenderId,
            title: "Pengembalian diajukan",
            message: "Peminjam mengabarkan barang siap dikembalikan.",
            type: "RETURN_REQUESTED",
          },
        });
      } else if (d.event === "RETURN_CONFIRM") {
        if (u.id !== t.lenderId || t.status !== "RETURN_REQUESTED")
          throw new Error("state");
        const late = Date.now() > t.expectedReturnDate.getTime();
        await tx.transaction.update({
          where: { id, status: "RETURN_REQUESTED" },
          data: {
            status: "COMPLETED",
            actualReturnDate: new Date(),
            completedAt: new Date(),
          },
        });
        await tx.quest.update({
          where: { id: t.questId },
          data: { status: "COMPLETED" },
        });
        await tx.item.update({
          where: { id: t.itemId },
          data: { status: "AVAILABLE" },
        });
        await tx.transactionEvent.create({
          data: { transactionId: id, actorId: u.id, eventType: d.event },
        });
        await tx.trustLedger.createMany({
          data: [
            {
              userId: t.lenderId,
              transactionId: id,
              pointType: "LENDER_COMPLETED",
              amount: 10,
              reason: "Quest dipenuhi dan transaksi selesai.",
              actorId: "system",
            },
            {
              userId: t.borrowerId,
              transactionId: id,
              pointType: "BORROWER_COMPLETED",
              amount: 3,
              reason: "Transaksi diselesaikan bersama.",
              actorId: "system",
            },
            ...(!late
              ? [
                  {
                    userId: t.borrowerId,
                    transactionId: id,
                    pointType: "BORROWER_ON_TIME",
                    amount: 5,
                    reason: "Barang dikembalikan tepat waktu.",
                    actorId: "system",
                  },
                ]
              : []),
          ],
        });
        await tx.profile.update({
          where: { userId: t.lenderId },
          data: { lenderScore: { increment: 10 } },
        });
        await tx.profile.update({
          where: { userId: t.borrowerId },
          data: { helpfulPoints: { increment: late ? 3 : 8 } },
        });
        const past = await tx.transaction.findMany({
          where: {
            borrowerId: t.borrowerId,
            status: "COMPLETED",
            actualReturnDate: { not: null },
          },
          select: { expectedReturnDate: true, actualReturnDate: true },
        });
        const lateTotal = past.filter(
          (x) =>
            x.actualReturnDate && x.actualReturnDate > x.expectedReturnDate,
        ).length;
        const trust = Math.round(
          60 + 40 * ((past.length - lateTotal) / Math.max(1, past.length)),
        );
        await tx.profile.update({
          where: { userId: t.borrowerId },
          data: { trustScore: trust, trustSample: past.length },
        });
        if (
          lateTotal >= 3 &&
          !(await tx.internalRiskFlag.findFirst({
            where: {
              userId: t.borrowerId,
              flagType: "FREQUENT_LATE_RETURN",
              active: true,
            },
          }))
        ) {
          await tx.internalRiskFlag.create({
            data: {
              userId: t.borrowerId,
              flagType: "FREQUENT_LATE_RETURN",
              level: "WATCH",
              reason: "Tiga atau lebih peminjaman tercatat terlambat.",
              sourceTransactionId: id,
            },
          });
        }
        await tx.notification.createMany({
          data: [
            {
              userId: t.lenderId,
              title: "Transaksi selesai",
              message: "Pengembalian telah dikonfirmasi bersama.",
              type: "TRANSACTION_COMPLETED",
            },
            {
              userId: t.borrowerId,
              title: "Transaksi selesai",
              message: "Terima kasih sudah berbagi dengan komunitas.",
              type: "TRANSACTION_COMPLETED",
            },
          ],
        });
      } else {
        if (t.status === "COMPLETED" || t.status === "DISPUTED")
          throw new Error("state");
        await tx.transaction.update({
          where: { id },
          data: { status: "DISPUTED" },
        });
        await tx.quest.update({
          where: { id: t.questId },
          data: { status: "DISPUTED" },
        });
        await tx.dispute.create({
          data: {
            transactionId: id,
            openedById: u.id,
            reason: "TRANSACTION_CONCERN",
            description:
              d.description || "Perlu bantuan untuk menyelesaikan transaksi.",
            previousTransactionStatus: t.status,
          },
        });
        await tx.transactionEvent.create({
          data: {
            transactionId: id,
            actorId: u.id,
            eventType: d.event,
            metadata: d.description,
          },
        });
        await tx.notification.create({
          data: {
            userId: other,
            title: "Transaksi masuk permasalahan",
            message: "Tim komunitas akan meninjau laporan ini.",
            type: "DISPUTE",
          },
        });
      }
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Periksa data yang dikirim."
            : "Aksi tidak sesuai status transaksi saat ini.",
      },
      { status: 409 },
    );
  }
}
