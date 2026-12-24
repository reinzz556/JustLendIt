import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { currentUser } from "@/lib/security";
import { QuestForm } from "@/app/quest-form";
import AppHeader from "@/components/AppHeader";

export default async function NewQuest() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return (
    <>
      <AppHeader active="quests" role={user.role} />
      <main className="shell" style={{ maxWidth: 820 }}>
        <div className="page-head">
          <div>
            <Link
              className="link"
              href="/quests"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Quest
            </Link>
            <h1 style={{ marginTop: 8 }}>Buat Quest</h1>
            <p className="sub">
              Minta bantuan tetangga untuk barang yang kamu butuhkan.
            </p>
          </div>
        </div>
        <QuestForm />
      </main>
    </>
  );
}
