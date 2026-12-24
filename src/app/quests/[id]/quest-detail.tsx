"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, UserRound } from "lucide-react";
import CategoryChip from "@/components/CategoryChip";
import StatusBadge from "@/components/StatusBadge";
import StatusTimeline from "@/components/StatusTimeline";
import Skeleton from "@/components/Skeleton";

type D = {
  quest: {
    id: string;
    title: string;
    itemName: string;
    category: string;
    description: string;
    reason: string;
    startDate: string;
    returnDate: string;
    status: string;
    distanceKm: number | null;
    requester: {
      username: string;
      displayName: string;
      trustScore: number;
      trustSample: number;
    };
    claim?: {
      id: string;
      lenderId: string;
      item: { id: string; name: string };
      status: string;
      rejectionReason?: string | null;
      meetingStatus?: string;
      meetingPlace?: string | null;
    };
    transactionId?: string;
    isRequester: boolean;
    isLender: boolean;
  };
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function QuestDetail({ id }: { id: string }) {
  const [d, setD] = useState<D>();
  const [items, setItems] = useState<{ id: string; name: string }[]>([]);
  const [sel, setSel] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch(`/api/quests/${id}`);
    const j = await r.json();
    if (r.ok) {
      setD(j);
      if (!j.quest.isRequester && !j.quest.claim) {
        const ir = await fetch("/api/items");
        const ij = await ir.json();
        setItems(
          (ij.items || []).filter(
            (x: { status: string }) => x.status === "AVAILABLE",
          ),
        );
      }
    } else setMsg(j.error);
  }

  useEffect(() => {
    load();
  }, [id]);

  async function act(path: string, body?: unknown) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      await load();
      setMsg("Berhasil diperbarui.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Aksi gagal.");
    } finally {
      setBusy(false);
    }
  }

  if (!d) {
    return (
      <section className="card" aria-busy="true">
        {msg ? (
          <p className="formerror" role="alert">
            {msg}
          </p>
        ) : (
          <>
            <span className="sr-only">Memuat Quest…</span>
            <Skeleton count={4} />
          </>
        )}
      </section>
    );
  }

  const q = d.quest;
  const canClaim = !q.isRequester && !q.claim && q.status === "OPEN";
  const canChat = Boolean(q.claim && (q.isRequester || q.isLender));
  const canCancel = q.isRequester && ["OPEN", "CLAIMED"].includes(q.status);
  const hasActions =
    canClaim || canChat || canCancel || Boolean(q.transactionId);

  return (
    <div className="detail-grid">
      <div className="stack-lg" style={{ minWidth: 0 }}>
        <section className="card detail-card">
          <div className="detail-meta">
            <CategoryChip category={q.category} />
            <StatusBadge status={q.status} kind="quest" />
            {q.distanceKm !== null ? (
              <span className="dist">
                <MapPin size={12} aria-hidden="true" />
                sekitar {q.distanceKm} km
              </span>
            ) : (
              <span className="dist">Quest saya</span>
            )}
          </div>
          <h1>{q.title}</h1>
          <p className="sub">
            Oleh{" "}
            <Link href={`/profile/${q.requester.username}`} className="link">
              {q.requester.displayName}
            </Link>{" "}
            ·{" "}
            <span
              style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              <UserRound size={13} aria-hidden="true" />
              {q.requester.trustSample
                ? `Kepercayaan ${Math.round(q.requester.trustScore)}/100`
                : "Anggota baru · data belum cukup"}
            </span>
          </p>
          <p className="detail-desc">{q.description}</p>
          <div className="reason-box">
            <span className="label">Alasan meminjam</span>
            <span>{q.reason}</span>
          </div>
          <p
            className="small mono"
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <CalendarDays size={14} aria-hidden="true" />
            {formatDate(q.startDate)} sampai {formatDate(q.returnDate)}
          </p>
          {q.claim && (
            <div className="confirm-box" style={{ gridTemplateColumns: "1fr" }}>
              <span className="label">Tawaran barang</span>
              <span style={{ fontWeight: 600 }}>{q.claim.item.name}</span>
              <StatusBadge status={q.claim.status} kind="claim" />
              {q.claim.status === "REJECTED" && q.claim.rejectionReason && (
                <span className="small">
                  Alasan penolakan: {q.claim.rejectionReason}
                </span>
              )}
            </div>
          )}
        </section>

        <section className="card detail-card">
          <h2 className="card-title">Tahap Quest</h2>
          <StatusTimeline status={q.status} kind="quest" />
        </section>
      </div>

      <aside className="detail-side">
        {hasActions ? (
          <div className="action-panel">
            <h2>Aksi</h2>
            {canClaim && (
              <>
                <p className="small">
                  Pilih salah satu barang tersedia milikmu untuk ditawarkan.
                </p>
                {items.length ? (
                  <>
                    <label className="select-inline">
                      <span className="small">Barang tersedia</span>
                      <select
                        value={sel}
                        onChange={(e) => setSel(e.target.value)}
                      >
                        <option value="">Pilih barang tersedia</option>
                        {items.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="btn block"
                      disabled={busy || !sel}
                      onClick={() =>
                        act(`/api/quests/${id}/claim`, { itemId: sel })
                      }
                    >
                      {busy ? "Memproses…" : "Ambil Quest"}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="small">
                      Belum ada barang tersedia di akunmu.
                    </p>
                    <Link className="btn secondary block" href="/items/new">
                      Tambah barang
                    </Link>
                  </>
                )}
              </>
            )}
            {canChat && q.claim && (
              <>
                <p className="small">
                  {q.isRequester && q.claim.status === "PENDING"
                    ? "Diskusikan barang dan tentukan titik kumpul di chat. Setujui atau tolak tawaran dari halaman chat."
                    : "Lanjutkan diskusi barang dan titik kumpul di halaman chat."}
                </p>
                <Link className="btn block" href={`/chat/${q.claim.id}`}>
                  {q.isRequester && q.claim.status === "PENDING"
                    ? "Buka chat & tinjau tawaran"
                    : "Buka chat"}
                </Link>
              </>
            )}
            {q.transactionId && (
              <Link
                className="btn block"
                href={`/transactions/${q.transactionId}`}
              >
                Buka transaksi
              </Link>
            )}
            {msg && (
              <p className="formsuccess" role="status">
                {msg}
              </p>
            )}
          </div>
        ) : null}

        {canCancel && (
          <div className="action-panel danger-zone">
            <h2>Batalkan Quest</h2>
            <p className="small">
              Quest yang dibatalkan tidak bisa dikembalikan. Tawaran barang yang
              menunggu akan dilepas.
            </p>
            <button
              className="btn coral block"
              disabled={busy}
              onClick={() => {
                if (confirm("Batalkan Quest ini?")) act(`/api/quests/${id}`);
              }}
            >
              Batalkan Quest
            </button>
            {!hasActions && msg && (
              <p className="small" role="status">
                {msg}
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
