import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";

const inputSchema = z.object({
  action: z.enum(["CONTINUE", "FORCE_RETURN"]),
  reason: z
    .string()
    .trim()
    .min(5, "Tulis alasan keputusan minimal 5 karakter.")
    .max(500),
});

const RESTORE_MAP: Record<string, { quest: string; item: string }> = {
  ACCEPTED: { quest: "ACCEPTED", item: "RESERVED" },
  MEETING_SCHEDULED: { quest: "MEETING_SCHEDULED", item: "RESERVED" },
  BORROWED: { quest: "IN_PROGRESS", item: "BORROWED" },
  RETURN_REQUESTED: { quest: "RETURN_PENDING", item: "BORROWED" },
};

function resolvePreviousStatus(
  stored: string | null,
  events: { eventType: string }[],
  meetingStatus: string | null,
) {
  if (stored && RESTORE_MAP[stored]) return stored;
  if (events.some((e) => e.eventType === "REQUEST_RETURN"))
    return "RETURN_REQUESTED";
  const handover = events.filter(
    (e) => e.eventType === "HANDOVER_CONFIRM",
  ).length;
  if (handover >= 2) return "BORROWED";
  if (meetingStatus === "AGREED") return "MEETING_SCHEDULED";
  return "ACCEPTED";
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await currentUser();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 403 });
  }
  const { id } = await params;
  const parsed = inputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Tindakan permasalahan tidak valid.",
      },
      { status: 400 },
    );
  }
  const { action, reason } = parsed.data;

  try {
    const result = await db.$transaction(async (tx) => {
      const dispute = await tx.dispute.findUnique({
        where: { id },
        include: {
          transaction: {
            include: {
              events: true,
              quest: { select: { id: true, title: true, itemName: true } },
              item: { select: { id: true, name: true } },
            },
          },
        },
      });
      if (!dispute) throw new Error("NOT_FOUND");
      if (dispute.status !== "OPEN") throw new Error("CLOSED");

      const t = dispute.transaction;
      const claim = await tx.questClaim.findFirst({
        where: { questId: t.questId, status: "ACCEPTED" },
        orderBy: { claimedAt: "desc" },
        select: { id: true, meetingStatus: true },
      });
      const previousStatus = resolvePreviousStatus(
        dispute.previousTransactionStatus,
        t.events,
        claim?.meetingStatus ?? null,
      );
      const now = new Date();
      let transactionStatus:
        | "ACCEPTED"
        | "MEETING_SCHEDULED"
        | "BORROWED"
        | "RETURN_REQUESTED"
        | "CANCELLED";
      let questStatus:
        | "ACCEPTED"
        | "MEETING_SCHEDULED"
        | "IN_PROGRESS"
        | "RETURN_PENDING"
        | "CANCELLED";
      let itemStatus: "AVAILABLE" | "RESERVED" | "BORROWED";
      let eventType: string;
      let notification: { title: string; message: string; type: string }[];

      if (action === "CONTINUE") {
        const restore = RESTORE_MAP[previousStatus] ?? RESTORE_MAP.ACCEPTED;
        transactionStatus = previousStatus as
          | "ACCEPTED"
          | "MEETING_SCHEDULED"
          | "BORROWED"
          | "RETURN_REQUESTED";
        questStatus = restore.quest as
          | "ACCEPTED"
          | "MEETING_SCHEDULED"
          | "IN_PROGRESS"
          | "RETURN_PENDING";
        itemStatus = restore.item as "RESERVED" | "BORROWED";
        eventType = "DISPUTE_CONTINUE";
        const message = `Pengelola mengizinkan transaksi dilanjutkan. Alasan: ${reason}`;
        notification = [
          {
            title: "Permasalahan diputuskan",
            message,
            type: "DISPUTE_RESOLVED",
          },
          {
            title: "Permasalahan diputuskan",
            message,
            type: "DISPUTE_RESOLVED",
          },
        ];
      } else {
        const handoverCount = t.events.filter(
          (e) => e.eventType === "HANDOVER_CONFIRM",
        ).length;
        const borrowedPhase =
          ["BORROWED", "RETURN_REQUESTED"].includes(previousStatus) ||
          handoverCount >= 2;
        if (borrowedPhase) {
          transactionStatus = "RETURN_REQUESTED";
          questStatus = "RETURN_PENDING";
          itemStatus = "BORROWED";
          eventType = "DISPUTE_FORCE_RETURN";
          notification = [
            {
              title: "Barang harus segera dikembalikan",
              message: `Pengelola meminta barang segera dikembalikan. Alasan: ${reason}`,
              type: "DISPUTE_FORCE_RETURN",
            },
            {
              title: "Permasalahan diputuskan: barang dikembalikan",
              message: `Pengelola meminta peminjam mengembalikan barang. Konfirmasi setelah barang kamu terima. Alasan: ${reason}`,
              type: "DISPUTE_FORCE_RETURN",
            },
          ];
        } else {
          transactionStatus = "CANCELLED";
          questStatus = "CANCELLED";
          itemStatus = "AVAILABLE";
          eventType = "DISPUTE_CANCEL";
          notification = [
            {
              title: "Transaksi dibatalkan",
              message: `Pengelola membatalkan transaksi setelah permasalahan. Alasan: ${reason}`,
              type: "DISPUTE_CANCELLED",
            },
            {
              title: "Transaksi dibatalkan",
              message: `Pengelola membatalkan transaksi setelah permasalahan. Alasan: ${reason}`,
              type: "DISPUTE_CANCELLED",
            },
          ];
        }
        if (transactionStatus === "CANCELLED" && claim) {
          await tx.questClaim.update({
            where: { id: claim.id },
            data: { status: "RELEASED" },
          });
        }
      }

      await tx.transaction.update({
        where: { id: t.id },
        data: { status: transactionStatus },
      });
      await tx.quest.update({
        where: { id: t.questId },
        data: { status: questStatus },
      });
      await tx.item.update({
        where: { id: t.itemId },
        data: { status: itemStatus },
      });
      const priorEvent = await tx.transactionEvent.findFirst({
        where: { transactionId: t.id, actorId: admin.id, eventType },
        select: { id: true },
      });
      if (priorEvent) {
        await tx.transactionEvent.update({
          where: { id: priorEvent.id },
          data: { metadata: reason, createdAt: now },
        });
      } else {
        await tx.transactionEvent.create({
          data: {
            transactionId: t.id,
            actorId: admin.id,
            eventType,
            metadata: reason,
          },
        });
      }
      await tx.dispute.update({
        where: { id },
        data: {
          status: "RESOLVED",
          resolutionAction:
            transactionStatus === "CANCELLED" ? "CANCEL" : action,
          resolution: reason,
          resolvedById: admin.id,
          resolvedAt: now,
        },
      });
      await tx.notification.createMany({
        data: [
          {
            userId: t.borrowerId,
            ...notification[0],
            link: `/transactions/${t.id}`,
          },
          {
            userId: t.lenderId,
            ...notification[1],
            link: `/transactions/${t.id}`,
          },
        ],
      });
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: "DISPUTE_RESOLVED",
          reason,
          targetType: "DISPUTE",
          targetId: id,
          changes: JSON.stringify({
            before: {
              disputeStatus: dispute.status,
              transactionStatus: t.status,
            },
            after: {
              disputeStatus: "RESOLVED",
              transactionStatus,
              action,
              previousStatus,
            },
          }),
        },
      });
      return { transactionStatus, action, transactionId: t.id };
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Permasalahan tidak ditemukan." },
        { status: 404 },
      );
    }
    if (e instanceof Error && e.message === "CLOSED") {
      return NextResponse.json(
        { error: "Permasalahan ini sudah diputuskan." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Keputusan permasalahan gagal disimpan." },
      { status: 500 },
    );
  }
}
