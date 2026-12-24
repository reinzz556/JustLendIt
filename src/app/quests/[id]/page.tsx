import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import QuestDetail from "@/app/quests/[id]/quest-detail";
import AppHeader from "@/components/AppHeader";

export default async function QuestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  if (!(await db.quest.findUnique({ where: { id }, select: { id: true } })))
    notFound();
  return (
    <>
      <AppHeader active="quests" role={user.role} />
      <main className="shell">
        <Link
          className="link"
          href="/quests"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Semua Quest
        </Link>
        <QuestDetail id={id} />
      </main>
    </>
  );
}
