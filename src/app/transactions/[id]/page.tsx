import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import TransactionActions from "@/app/transactions/[id]/transaction-actions";
import LocationShare from "@/app/transactions/[id]/location-share";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";
import StatusTimeline from "@/components/StatusTimeline";
import MapLinks from "@/components/MapLinks";

const EVENT_LABELS: Record<string, string> = {
  HANDOVER_CONFIRM: "Konfirmasi serah terima",
  REQUEST_RETURN: "Pengajuan pengembalian",
  RETURN_CONFIRM: "Konfirmasi barang kembali",
  OPEN_DISPUTE: "Permasalahan dibuka",
  DISPUTE_CONTINUE: "Permasalahan diputuskan: transaksi dilanjutkan",
  DISPUTE_FORCE_RETURN: "Permasalahan diputuskan: barang harus dikembalikan",
  DISPUTE_CANCEL: "Permasalahan diputuskan: transaksi dibatalkan",
};

export default async function TransactionDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const u = await currentUser();
  if (!u) redirect("/login");
  const { id } = await params;
  const t = await db.transaction.findFirst({
    where: { id, OR: [{ borrowerId: u.id }, { lenderId: u.id }] },
    include: {
      quest: true,
      item: true,
      events: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!t) notFound();
  const claim = await db.questClaim.findFirst({
    where: { questId: t.questId, status: "ACCEPTED" },
    orderBy: { claimedAt: "desc" },
    select: {
      id: true,
      meetingStatus: true,
      meetingPlace: true,
      meetingNote: true,
      meetingLatitude: true,
      meetingLongitude: true,
    },
  });
  const role = t.borrowerId === u.id ? "PEMINJAM" : "PEMINJAMKAN";
  const handoverCount = t.events.filter(
    (e) => e.eventType === "HANDOVER_CONFIRM",
  ).length;
  const myConfirmed = t.events.some(
    (e) => e.eventType === "HANDOVER_CONFIRM" && e.actorId === u.id,
  );
  const otherConfirmed = t.events.some(
    (e) => e.eventType === "HANDOVER_CONFIRM" && e.actorId !== u.id,
  );
  const handoverPassed = ["BORROWED", "RETURN_REQUESTED", "COMPLETED"].includes(
    t.status,
  );
  const myDone = myConfirmed || handoverPassed;
  const otherDone = otherConfirmed || handoverPassed;
  const showHandover = ["ACCEPTED", "MEETING_SCHEDULED"].includes(t.status);

  return (
    <>
      <AppHeader active="transactions" role={u.role} />
      <main className="shell">
        <Link
          className="link"
          href="/transactions"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Semua transaksi
        </Link>
        <div className="detail-grid">
          <div className="stack-lg" style={{ minWidth: 0 }}>
            <section className="card detail-card">
              <div className="detail-meta">
                <StatusBadge status={t.status} kind="transaction" />
                <span className="cat-chip">
                  {role === "PEMINJAM"
                    ? "Sebagai peminjam"
                    : "Sebagai pemilik barang"}
                </span>
              </div>
              <h1>{t.quest.title || t.quest.itemName}</h1>
              <p className="sub">
                Barang:{" "}
                <strong style={{ color: "var(--text)" }}>{t.item.name}</strong>{" "}
                · Target kembali{" "}
                <span className="mono">
                  {t.expectedReturnDate.toLocaleDateString("id-ID")}
                </span>
                {t.actualReturnDate ? (
                  <>
                    {" "}
                    · Kembali{" "}
                    <span className="mono">
                      {t.actualReturnDate.toLocaleDateString("id-ID")}
                    </span>
                  </>
                ) : null}
              </p>
            </section>

            <section className="card detail-card">
              <h2 className="card-title">
                Tahap serah terima dan pengembalian
              </h2>
              <StatusTimeline
                status={t.status}
                kind="transaction"
                events={t.events}
                handoverCount={handoverCount}
              />
            </section>

            <section className="card detail-card">
              <h2 className="card-title">Riwayat aktivitas</h2>
              {t.events.length ? (
                <ul className="event-list">
                  {t.events.map((e) => (
                    <li className="event-row" key={e.id}>
                      <span className="event-dot" aria-hidden="true" />
                      <div>
                        <div className="event-title">
                          {EVENT_LABELS[e.eventType] ||
                            e.eventType.replaceAll("_", " ")}
                          <span className="small">
                            {" "}
                            · {e.actorId === u.id ? "Kamu" : "Pihak lain"}
                          </span>
                        </div>
                        <div className="event-time">
                          {e.createdAt.toLocaleString("id-ID")}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sub">Belum ada aktivitas tercatat.</p>
              )}
            </section>
          </div>

          <aside className="detail-side">
            {claim && (
              <section className="card detail-card">
                <h2 className="card-title">Chat &amp; titik kumpul</h2>
                {claim.meetingPlace ? (
                  <div className="meeting-box">
                    <strong>{claim.meetingPlace}</strong>
                    {claim.meetingNote && (
                      <span className="small">{claim.meetingNote}</span>
                    )}
                    <span className="small">
                      {claim.meetingStatus === "AGREED"
                        ? "Titik kumpul disepakati."
                        : "Menunggu persetujuan titik kumpul."}
                    </span>
                    {claim.meetingLatitude != null &&
                      claim.meetingLongitude != null && (
                        <MapLinks
                          latitude={claim.meetingLatitude}
                          longitude={claim.meetingLongitude}
                          label="titik kumpul"
                        />
                      )}
                  </div>
                ) : (
                  <p className="sub">
                    Belum ada titik kumpul. Sepakati tempat serah terima lewat
                    chat.
                  </p>
                )}
                <Link
                  className="btn secondary block"
                  href={`/chat/${claim.id}`}
                >
                  Buka chat
                </Link>
              </section>
            )}
            {showHandover && (
              <section className="card detail-card">
                <h2 className="card-title">Konfirmasi serah terima</h2>
                <div className="confirm-grid">
                  <div className={`confirm-box ${myDone ? "done" : "pending"}`}>
                    <span className="label">Kamu</span>
                    <span className="state">
                      {myDone ? (
                        <CheckCircle2 size={15} aria-hidden="true" />
                      ) : (
                        <Clock size={15} aria-hidden="true" />
                      )}
                      {myDone ? "Sudah konfirmasi" : "Belum konfirmasi"}
                    </span>
                  </div>
                  <div
                    className={`confirm-box ${otherDone ? "done" : "pending"}`}
                  >
                    <span className="label">Pihak lain</span>
                    <span className="state">
                      {otherDone ? (
                        <CheckCircle2 size={15} aria-hidden="true" />
                      ) : (
                        <Clock size={15} aria-hidden="true" />
                      )}
                      {otherDone ? "Sudah konfirmasi" : "Belum konfirmasi"}
                    </span>
                  </div>
                </div>
                <p className="small">
                  {myDone && otherDone
                    ? "Kedua pihak sudah konfirmasi."
                    : myDone
                      ? "Kamu sudah konfirmasi. Menunggu konfirmasi pihak lain."
                      : "Kamu belum konfirmasi. Status berubah menjadi Dipinjam setelah kedua pihak konfirmasi."}
                </p>
              </section>
            )}
            {role === "PEMINJAM" &&
              ["BORROWED", "RETURN_REQUESTED", "DISPUTED"].includes(
                t.status,
              ) && (
                <section className="card detail-card">
                  <h2 className="card-title">Lokasi terakhir peminjam</h2>
                  <p className="small">
                    Bagikan lokasi terakhir saat barang sedang dipinjam atau
                    dalam permasalahan agar pengelola dapat membantu
                    pengembalian.
                  </p>
                  <LocationShare
                    transactionId={t.id}
                    initialLatitude={t.borrowerLastLatitude}
                    initialLongitude={t.borrowerLastLongitude}
                    initialAt={t.borrowerLastLocationAt?.toISOString() ?? null}
                  />
                </section>
              )}
            <TransactionActions
              id={id}
              role={role}
              status={t.status}
              events={t.events.map((e) => ({
                eventType: e.eventType,
                isMine: e.actorId === u.id,
                createdAt: e.createdAt,
              }))}
            />
          </aside>
        </div>
      </main>
    </>
  );
}
