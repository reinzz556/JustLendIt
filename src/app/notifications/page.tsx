import { redirect } from "next/navigation";
import Link from "next/link";
import { Bell, BellRing, Check, CircleDot } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import EmptyState from "@/components/EmptyState";

const NOTIF_LINKS: Record<string, { href: string; label: string }> = {
  QUEST_CREATED: { href: "/quests#quest-saya", label: "Lihat Quest saya" },
  QUEST_CLAIMED: { href: "/quests#quest-saya", label: "Tinjau tawaran" },
  QUEST_ACCEPTED: { href: "/transactions", label: "Lihat transaksi" },
  QUEST_REJECTED: { href: "/quests", label: "Lihat Quest" },
  RETURN_REQUESTED: { href: "/transactions", label: "Lihat transaksi" },
  MEETING_PROPOSED: { href: "/chat", label: "Buka chat" },
  MEETING_AGREED: { href: "/chat", label: "Buka chat" },
};

export default async function Notifications() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const rows = await db.notification.findMany({
    where: { userId: u.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <AppHeader active="notifications" role={u.role} />
      <main className="shell" style={{ maxWidth: 860 }}>
        <div className="page-head">
          <div>
            <span className="eyebrow">Kotak masuk</span>
            <h1>Notifikasi</h1>
            <p className="sub">
              Kabar terbaru tentang Quest dan transaksi yang melibatkanmu.
            </p>
          </div>
        </div>
        {rows.length ? (
          <div className="notif-list">
            {rows.map((n) => {
              const unread = !n.readAt;
              const target = n.link
                ? {
                    href: n.link,
                    label: n.link.startsWith("/chat/")
                      ? "Buka chat"
                      : "Buka halaman",
                  }
                : NOTIF_LINKS[n.type];
              return (
                <article
                  className={`notif${unread ? " unread" : ""}`}
                  key={n.id}
                >
                  <span className="notif-icon" aria-hidden="true">
                    {unread ? <BellRing size={18} /> : <Bell size={18} />}
                  </span>
                  <div className="notif-body">
                    <div className="notif-top">
                      <h2 className="notif-title">{n.title}</h2>
                      {unread ? (
                        <span className="badge badge-lime">
                          <CircleDot size={13} aria-hidden="true" />
                          Belum dibaca
                        </span>
                      ) : (
                        <span className="badge badge-muted">
                          <Check size={13} aria-hidden="true" />
                          Sudah dibaca
                        </span>
                      )}
                    </div>
                    <p className="sub">{n.message}</p>
                    <div className="notif-meta">
                      <span className="notif-time">
                        {n.createdAt.toLocaleString("id-ID")}
                      </span>
                      {target && (
                        <Link className="link" href={target.href}>
                          {target.label} →
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="Belum ada notifikasi"
            description="Kabar tentang Quest, tawaran, dan transaksi akan muncul di sini."
          />
        )}
      </main>
    </>
  );
}
