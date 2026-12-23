import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import ReportAction from "@/app/admin/report-action";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";

export default async function Admin() {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.role !== "ADMIN") redirect("/dashboard");
  const [users, active, items, quests, transactions, reports, disputes, audits] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { status: "ACTIVE" } }),
    db.item.count(),
    db.quest.count({ where: { status: { in: ["OPEN", "CLAIMED", "ACCEPTED", "BORROWED", "RETURN_REQUESTED"] } } }),
    db.transaction.count(),
    db.report.findMany({ where: { status: "OPEN" }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.dispute.count({ where: { status: "OPEN" } }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const stats: [string, number][] = [
    ["Pengguna", users],
    ["Aktif", active],
    ["Barang", items],
    ["Quest aktif", quests],
    ["Transaksi", transactions],
    ["Sengketa", disputes],
  ];
  return (
    <>
      <AppHeader active="admin" role={u.role} />
      <main className="shell">
        <div className="page-head">
          <div>
            <span className="eyebrow">Moderasi</span>
            <h1>Moderasi komunitas</h1>
            <p className="sub">Ringkasan data, laporan terbuka, dan audit tindakan admin.</p>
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
            <p className="table-hint">Geser tabel ke samping untuk melihat semua kolom di layar kecil.</p>
          </>
        ) : (
          <EmptyState icon={ShieldCheck} title="Tidak ada laporan terbuka" description="Laporan baru dari komunitas akan tampil di tabel ini." />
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
                    <td className="mono">{a.createdAt.toLocaleString("id-ID")}</td>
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
          <EmptyState icon={ShieldCheck} title="Belum ada audit" description="Tindakan admin akan tercatat di sini." />
        )}
      </main>
    </>
  );
}
