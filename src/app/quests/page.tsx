import { redirect } from "next/navigation";
import type { QuestStatus } from "@prisma/client";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import QuestList from "@/app/quests/quest-list";

const ACTIVE_QUEST_STATUSES: QuestStatus[] = [
  "OPEN",
  "CLAIMED",
  "AWAITING_APPROVAL",
  "ACCEPTED",
  "MEETING_SCHEDULED",
  "IN_PROGRESS",
  "BORROWED",
  "RETURN_PENDING",
  "RETURN_REQUESTED",
];

export default async function Quests() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const [myQuests, offers] = await Promise.all([
    db.quest.findMany({
      where: { requesterId: user.id, status: { in: ACTIVE_QUEST_STATUSES } },
      include: {
        claims: {
          orderBy: { claimedAt: "desc" },
          take: 1,
          include: { item: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.questClaim.findMany({
      where: { lenderId: user.id, status: "PENDING" },
      include: {
        quest: {
          select: { id: true, title: true, itemName: true, status: true },
        },
        item: { select: { name: true } },
      },
      orderBy: { claimedAt: "desc" },
      take: 5,
    }),
  ]);
  return (
    <>
      <AppHeader active="quests" role={user.role} />
      <main className="shell">
        <QuestList
          myQuests={myQuests.map((q) => {
            const c = q.claims[0];
            return {
              id: q.id,
              title: q.title,
              itemName: q.itemName,
              category: q.category,
              status: q.status,
              returnDate: q.returnDate.toISOString(),
              claim: c
                ? { status: c.status, item: { name: c.item.name } }
                : null,
            };
          })}
          offers={offers.map((o) => ({
            id: o.id,
            item: { name: o.item.name },
            quest: {
              id: o.quest.id,
              title: o.quest.title,
              itemName: o.quest.itemName,
              status: o.quest.status,
            },
          }))}
        />
      </main>
    </>
  );
}
