import { NextResponse } from "next/server";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
export async function GET() {
  const u = await currentUser();
  if (!u || u.role !== "ADMIN")
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 403 });
  const [
    users,
    activeUsers,
    items,
    quests,
    activeQuests,
    transactions,
    overdue,
    disputes,
    reports,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { status: "ACTIVE" } }),
    db.item.count(),
    db.quest.count(),
    db.quest.count({
      where: {
        status: {
          in: ["OPEN", "CLAIMED", "ACCEPTED", "BORROWED", "RETURN_REQUESTED"],
        },
      },
    }),
    db.transaction.count(),
    db.transaction.count({
      where: {
        status: { in: ["BORROWED", "RETURN_REQUESTED"] },
        expectedReturnDate: { lt: new Date() },
      },
    }),
    db.dispute.count({ where: { status: "OPEN" } }),
    db.report.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);
  return NextResponse.json({
    stats: {
      users,
      activeUsers,
      items,
      quests,
      activeQuests,
      transactions,
      overdue,
      disputes,
    },
    reports,
  });
}
