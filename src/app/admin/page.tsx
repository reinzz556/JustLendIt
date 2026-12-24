import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import ReportAction from "@/app/admin/report-action";
import DisputeAction from "@/app/admin/dispute-action";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import MapLinks from "@/components/MapLinks";

const RESOLUTION_LABELS: Record<string, string> = {
  CONTINUE: "Transaksi dilanjutkan",
  FORCE_RETURN: "Barang dipaksa dikembalikan",
  CANCEL: "Transaksi dibatalkan",
};

function fmtDateTime(d: Date | null) {
  return d
    ? d.toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";
}

function derivePreviousStatus(
  d: {
    previousTransactionStatus: string | null;
    transaction: { events: { eventType: string }[] };
  },
  meetingStatus: string | null,
) {
  const stored = d.previousTransactionStatus;
  if (stored && stored !== "DISPUTED") return stored;
  if (d.transaction.events.some((e) => e.eventType === "REQUEST_RETURN"))
    return "RETURN_REQUESTED";
  const handover = d.transaction.events.filter(
    (e) => e.eventType === "HANDOVER_CONFIRM",
  ).length;
  if (handover >= 2) return "BORROWED";
  if (meetingStatus === "AGREED") return "MEETING_SCHEDULED";
  return "ACCEPTED";
}

export default async function Admin() {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.role !== "ADMIN") redirect("/dashboard");
  const [
    users,
    active,
    items,
    quests,
    transactions,
    reports,
    openDisputeCount,
    disputes,
    resolvedDisputes,
    audits,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { status: "ACTIVE" } }),
    db.item.count(),
    db.quest.count({
      where: {
        status: {
          in: ["OPEN", "CLAIMED", "ACCEPTED", "BORROWED", "RETURN_REQUESTED"],
        },
      },
    }),
    db.transaction.count(),
    db.report.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    db.dispute.count({ where: { status: "OPEN" } }),
    db.dispute.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        transaction: {
          include: {
            events: { select: { eventType: true } },
            quest: { select: { id: true, title: true, itemName: true } },
            item: { select: { id: true, name: true } },
          },
        },
      },
    }),
    db.dispute.findMany({
      where: { status: { not: "OPEN" } },
      orderBy: { resolvedAt: "desc" },
      take: 10,
      include: {
        transaction: {
          include: {
            quest: { select: { title: true, itemName: true } },
            item: { select: { name: true } },
          },
        },
      },
    }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  const userIds = Array.from(
    new Set([
      ...disputes.flatMap((d) => [
        d.openedById,
        d.transaction.borrowerId,
        d.transaction.lenderId,
      ]),
      ...resolvedDisputes.flatMap((d) => [
        d.openedById,
        d.transaction.borrowerId,
        d.transaction.lenderId,
        ...(d.resolvedById ? [d.resolvedById] : []),
      ]),
    ]),
  );
  const people = userIds.length
    ? await db.user.findMany({
        where: { id: { in: userIds } },
        select: {
          id: true,
          username: true,
          profile: {
            select: {
              fullName: true,
              locationLatitude: true,
              locationLongitude: true,
            },
          },
        },
      })
    : [];
  const personMap = new Map(people.map((p) => [p.id, p]));
  const nameOf = (id: string) => {
    const p = personMap.get(id);
    return p?.profile?.fullName || p?.username || "Pengguna";
  };

  const questIds = disputes.map((d) => d.transaction.questId);
  const claims = questIds.length
    ? await db.questClaim.findMany({
        where: { questId: { in: questIds }, status: "ACCEPTED" },
        orderBy: { claimedAt: "desc" },
        select: {
          questId: true,
          meetingStatus: true,
          meetingPlace: true,
          meetingNote: true,
          meetingLatitude: true,
          meetingLongitude: true,
        },
      })
    : [];
  const claimMap = new Map<string, (typeof claims)[number]>();
  for (const c of claims)
    if (!claimMap.has(c.questId)) claimMap.set(c.questId, c);

  const stats: [string, number][] = [
    ["Pengguna", users],
    ["Aktif", active],
    ["Barang", items],
    ["Quest aktif", quests],
    ["Transaksi", transactions],
    ["Permasalahan", openDisputeCount],
  ];
  return (
    <>
      <AppHeader active="admin" role={u.role} />
      <main className="shell">
        <div className="page-head">
          <div>
            <span className="eyebrow">Moderasi</span>
            <h1>Moderasi komunitas</h1>
            <p className="sub">
              Ringkasan data, permasalahan, laporan terbuka, dan audit tindakan
              admin.
            </p>
          </div>
        </div>

        <section className="admin-stats" aria-label="Ringkasan data">
          {stats.map(([label, n]) => (
            <div className="admin-stat" key={label}>
              <span className="label">{label}</span>
              <span className="value">{n}</span>
            </div>
          ))}
        </section>

        <div className="sectionhead">
          <h2>Permasalahan terbuka</h2>
        </div>
        {disputes.length ? (
          <div className="stack-lg">
            {disputes.map((d) => {
              const t = d.transaction;
              const claim = claimMap.get(t.questId);
              const previousStatus = derivePreviousStatus(
                d,
                claim?.meetingStatus ?? null,
              );
              const handoverCount = t.events.filter(
                (e) => e.eventType === "HANDOVER_CONFIRM",
              ).length;
              const borrowedPhase =
                ["BORROWED", "RETURN_REQUESTED"].includes(previousStatus) ||
                handoverCount >= 2;
              const openedRole =
                d.openedById === t.borrowerId
                  ? "Peminjam"
                  : d.openedById === t.lenderId
                    ? "Pemilik barang"
                    : "Pengguna";
              const borrower = personMap.get(t.borrowerId);
              const hasShared =
                t.borrowerLastLatitude != null &&
                t.borrowerLastLongitude != null;
              const profileLat = borrower?.profile?.locationLatitude ?? null;
              const profileLon = borrower?.profile?.locationLongitude ?? null;
              return (
                <article className="card detail-card dispute-card" key={d.id}>
                  <div className="chat-offer-head">
                    <div>
                      <span className="eyebrow">Permasalahan terbuka</span>
                      <h2>{t.quest.title || t.quest.itemName}</h2>
                      <p className="sub">
                        Barang:{" "}
                        <strong style={{ color: "var(--text)" }}>
                          {t.item.name}
                        </strong>{" "}
                        · Transaksi <span className="mono">{t.id}</span>
                      </p>
                    </div>
                    <StatusBadge status={d.status} kind="dispute" />
                  </div>

                  <dl className="dispute-grid">
                    <div>
                      <dt>Dibuka oleh</dt>
                      <dd>
                        {nameOf(d.openedById)}{" "}
                        <span className="small">({openedRole})</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Waktu laporan</dt>
                      <dd>{fmtDateTime(d.createdAt)}</dd>
                    </div>
                    <div>
                      <dt>Status sebelum permasalahan</dt>
                      <dd>
                        <StatusBadge
                          status={previousStatus}
                          kind="transaction"
                        />
                      </dd>
                    </div>
                    <div>
                      <dt>Target kembali</dt>
                      <dd>
                        {t.expectedReturnDate.toLocaleDateString("id-ID")}
                      </dd>
                    </div>
                    <div>
                      <dt>Peminjam</dt>
                      <dd>{nameOf(t.borrowerId)}</dd>
                    </div>
                    <div>
                      <dt>Pemilik barang</dt>
                      <dd>{nameOf(t.lenderId)}</dd>
                    </div>
                  </dl>

                  <div className="dispute-note">
                    <span className="small">Alasan dan deskripsi</span>
                    <strong>{d.reason}</strong>
                    <span>{d.description}</span>
                  </div>

                  <div className="dispute-loc">
                    <span className="small">Posisi terakhir peminjam</span>
                    {hasShared ? (
                      <>
                        <strong>
                          {t.borrowerLastLatitude!.toFixed(5)},{" "}
                          {t.borrowerLastLongitude!.toFixed(5)}
                        </strong>
                        <span className="small">
                          Dibagikan {fmtDateTime(t.borrowerLastLocationAt)}
                        </span>
                        <MapLinks
                          latitude={t.borrowerLastLatitude!}
                          longitude={t.borrowerLastLongitude!}
                          label="posisi terakhir peminjam"
                        />
                      </>
                    ) : (
                      <span>Peminjam belum membagikan lokasi terbaru.</span>
                    )}
                    {profileLat != null && profileLon != null && (
                      <>
                        <span className="small">
                          Lokasi perkiraan profil: {profileLat.toFixed(4)},{" "}
                          {profileLon.toFixed(4)}
                        </span>
                        <MapLinks
                          latitude={profileLat}
                          longitude={profileLon}
                          label="profil peminjam"
                        />
                      </>
                    )}
                  </div>

                  {claim?.meetingPlace && (
                    <div className="dispute-note">
                      <span className="small">Titik kumpul disepakati</span>
                      <strong>{claim.meetingPlace}</strong>
                      {claim.meetingNote && <span>{claim.meetingNote}</span>}
                      {claim.meetingLatitude != null &&
                        claim.meetingLongitude != null && (
                          <MapLinks
                            latitude={claim.meetingLatitude}
                            longitude={claim.meetingLongitude}
                            label="titik kumpul"
                          />
                        )}
                    </div>
                  )}

                  <DisputeAction id={d.id} borrowedPhase={borrowedPhase} />
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={ShieldCheck}
            title="Tidak ada permasalahan terbuka"
            description="Permasalahan yang dibuka pengguna dari halaman transaksi akan tampil di sini."
          />
        )}

        {resolvedDisputes.length > 0 && (
          <>
            <div className="sectionhead">
              <h2>Permasalahan selesai</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Selesai</th>
                    <th scope="col">Transaksi</th>
                    <th scope="col">Keputusan</th>
                    <th scope="col">Alasan</th>
                    <th scope="col">Admin</th>
                  </tr>
                </thead>
                <tbody>
                  {resolvedDisputes.map((d) => (
                    <tr key={d.id}>
                      <td className="mono">{fmtDateTime(d.resolvedAt)}</td>
                      <td>
                        {d.transaction.quest.title ||
                          d.transaction.quest.itemName}
                        <div className="small">{d.transaction.item.name}</div>
                      </td>
                      <td>
                        {RESOLUTION_LABELS[d.resolutionAction || ""] ||
                          d.resolutionAction ||
                          "Selesai"}
                      </td>
                      <td className="reason">{d.resolution}</td>
                      <td>{d.resolvedById ? nameOf(d.resolvedById) : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="sectionhead">
          <h2>Laporan terbuka</h2>
        </div>
        {reports.length ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Target</th>
                    <th scope="col">Alasan</th>
                    <th scope="col">Deskripsi</th>
                    <th scope="col">Status</th>
                    <th scope="col">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <span className="mono">{r.targetType}</span>
                        <div className="small">{r.targetId}</div>
                      </td>
                      <td>
                        {r.reason}
                        <div className="mono small" style={{ marginTop: 4 }}>
                          {r.createdAt.toLocaleDateString("id-ID")}
                        </div>
                      </td>
                      <td className="reason">{r.description}</td>
                      <td>
                        <StatusBadge status={r.status} kind="report" />
                      </td>
                      <td>
                        <ReportAction id={r.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="table-hint">
              Geser tabel ke samping untuk melihat semua kolom di layar kecil.
            </p>
          </>
        ) : (
          <EmptyState
            icon={ShieldCheck}
            title="Tidak ada laporan umum terbuka"
            description="Laporan umum baru dari komunitas akan tampil di tabel ini. Permasalahan transaksi tampil di bagian Permasalahan terbuka."
          />
        )}

        <div className="sectionhead">
          <h2>Audit terbaru</h2>
        </div>
        {audits.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Aksi</th>
                  <th scope="col">Target</th>
                  <th scope="col">Alasan</th>
                </tr>
              </thead>
              <tbody>
                {audits.map((a) => (
                  <tr key={a.id}>
                    <td className="mono">
                      {a.createdAt.toLocaleString("id-ID")}
                    </td>
                    <td>{a.action}</td>
                    <td>
                      <span className="mono">{a.targetType}</span>
                      <div className="small">{a.targetId}</div>
                    </td>
                    <td className="reason">{a.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={ShieldCheck}
            title="Belum ada audit"
            description="Tindakan admin akan tercatat di sini."
          />
        )}
      </main>
    </>
  );
}
