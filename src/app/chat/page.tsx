import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";

const FILE_LABELS: Record<string, string> = {
  IMAGE: "Gambar",
  AUDIO: "Pesan suara",
  VIDEO: "Video",
  DOCUMENT: "Dokumen",
};

function preview(kind: string, body: string | null, fileName: string | null) {
  if (kind === "TEXT" || kind === "SYSTEM") return body || "";
  const base = FILE_LABELS[kind] || "Lampiran";
  return kind === "DOCUMENT" && fileName ? `${base}: ${fileName}` : base;
}

function initialOf(name: string) {
  return (name.trim()[0] || "?").toUpperCase();
}

export default async function ChatListPage() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const claims = await db.questClaim.findMany({
    where: { OR: [{ lenderId: u.id }, { quest: { requesterId: u.id } }] },
    include: {
      quest: {
        include: {
          requester: {
            select: {
              id: true,
              username: true,
              profile: { select: { fullName: true } },
            },
          },
        },
      },
      item: { select: { name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { claimedAt: "desc" },
    take: 50,
  });
  const lenderIds = Array.from(
    new Set(
      claims.filter((c) => c.quest.requesterId === u.id).map((c) => c.lenderId),
    ),
  );
  const lenders = lenderIds.length
    ? await db.user.findMany({
        where: { id: { in: lenderIds } },
        select: {
          id: true,
          username: true,
          profile: { select: { fullName: true } },
        },
      })
    : [];
  const lenderMap = new Map(lenders.map((l) => [l.id, l]));
  const rows = claims
    .map((c) => {
      const iAmRequester = c.quest.requesterId === u.id;
      const other = iAmRequester
        ? lenderMap.get(c.lenderId)
        : c.quest.requester;
      const otherName =
        other?.profile?.fullName || other?.username || "Pengguna";
      const last = c.messages[0];
      const activity = Math.max(
        c.claimedAt.getTime(),
        last?.createdAt.getTime() ?? 0,
      );
      return {
        id: c.id,
        otherName,
        roleLabel: iAmRequester ? "Pemilik barang" : "Peminjam",
        itemName: c.item.name,
        questTitle: c.quest.title || c.quest.itemName,
        status: c.status,
        lastText: last
          ? preview(last.kind, last.body, last.fileName)
          : "Belum ada pesan.",
        lastAt: last?.createdAt ?? c.claimedAt,
        activity,
      };
    })
    .sort((a, b) => b.activity - a.activity);

  return (
    <>
      <AppHeader active="chat" role={u.role} />
      <main className="shell" style={{ maxWidth: 860 }}>
        <div className="page-head">
          <div>
            <span className="eyebrow">Diskusi tawaran</span>
            <h1>Chat</h1>
            <p className="sub">
              Diskusikan barang, kirim pesan suara, gambar, video, atau dokumen,
              dan sepakati titik kumpul.
            </p>
          </div>
        </div>
        {rows.length ? (
          <div className="chat-list">
            {rows.map((row) => (
              <Link
                key={row.id}
                className="chat-list-row"
                href={`/chat/${row.id}`}
              >
                <span className="chat-avatar" aria-hidden="true">
                  {initialOf(row.otherName)}
                </span>
                <div className="chat-list-main">
                  <div className="chat-list-top">
                    <h2>{row.otherName}</h2>
                    <time
                      className="small mono"
                      dateTime={row.lastAt.toISOString()}
                    >
                      {row.lastAt.toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                  <p className="small">
                    {row.roleLabel} · Tawaran{" "}
                    <strong style={{ color: "var(--text)" }}>
                      {row.itemName}
                    </strong>
                  </p>
                  <p className="chat-preview">{row.lastText}</p>
                  <div className="chat-list-meta">
                    <span className="small">Quest: {row.questTitle}</span>
                    <StatusBadge status={row.status} kind="claim" />
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="chat-list-arrow"
                />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={MessageCircle}
            title="Belum ada chat"
            description="Chat muncul setelah seseorang menawarkan barang untuk Quest-mu, atau setelah kamu mengirim tawaran barang."
          >
            <Link className="btn" href="/quests">
              Lihat Quest
            </Link>
          </EmptyState>
        )}
      </main>
    </>
  );
}
