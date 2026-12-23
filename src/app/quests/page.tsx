import { redirect } from "next/navigation";
import { currentUser } from "@/lib/security";
import AppHeader from "@/components/AppHeader";
import QuestList from "@/app/quests/quest-list";

export default async function Quests() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return (
    <>
      <AppHeader active="quests" role={user.role} />
      <main className="shell">
        <QuestList />
      </main>
    </>
  );
}
