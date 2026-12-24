import { NextResponse } from "next/server";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
export async function GET() {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const items = await db.transaction.findMany({
    where: { OR: [{ borrowerId: u.id }, { lenderId: u.id }] },
    include: {
      quest: { select: { title: true, itemName: true } },
      item: { select: { name: true } },
      events: {
        orderBy: { createdAt: "asc" },
        select: { eventType: true, createdAt: true, actorId: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({
    transactions: items.map((t) => ({
      id: t.id,
      title: t.quest.title || t.quest.itemName,
      itemName: t.item.name,
      status: t.status,
      role: t.borrowerId === u.id ? "PEMINJAM" : "PEMINJAMKAN",
      expectedReturnDate: t.expectedReturnDate,
      events: t.events.map((e) => ({
        eventType: e.eventType,
        createdAt: e.createdAt,
        isMine: e.actorId === u.id,
      })),
    })),
  });
}
