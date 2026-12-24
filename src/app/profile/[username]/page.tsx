import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Package, ClipboardCheck } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import ScoreMeter from "@/components/ScoreMeter";

export default async function PublicProfile({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const viewer = await currentUser();
  if (!viewer) redirect("/login");
  const { username } = await params;
  const u = await db.user.findUnique({
    where: { username },
    include: { profile: true },
  });
  if (!u || u.status !== "ACTIVE") notFound();
  const [items, transactions] = await Promise.all([
    db.item.count({ where: { ownerId: u.id, status: { not: "ARCHIVED" } } }),
    db.transaction.count({
      where: {
        OR: [{ borrowerId: u.id }, { lenderId: u.id }],
        status: "COMPLETED",
      },
    }),
  ]);
  const displayName = u.profile?.fullName || u.username;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
  return (
    <>
      <AppHeader active="profile" role={viewer.role} />
      <main className="shell" style={{ maxWidth: 900 }}>
        <Link
          className="link"
          href="/dashboard"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Kembali
        </Link>
        <div className="detail-grid">
          <section className="card profile-card">
            <div className="detail-meta">
              <span className="profile-avatar" aria-hidden="true">
                {initials || "@"}
              </span>
              <div>
                <span className="eyebrow">Profil komunitas</span>
                <h1 style={{ fontSize: 28 }}>{displayName}</h1>
                <p className="sub">
                  @{u.username} · Bergabung{" "}
                  <span className="mono">
                    {u.createdAt.toLocaleDateString("id-ID")}
                  </span>
                </p>
              </div>
            </div>
            {u.profile?.bio && <p className="detail-desc">{u.profile.bio}</p>}
            {u.profile?.publicLocation && (
              <p
                className="small"
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <MapPin size={14} aria-hidden="true" />
                Wilayah: {u.profile.publicLocation}
              </p>
            )}
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>
              <ScoreMeter
                label="Kepercayaan Komunitas"
                value={
                  u.profile?.trustSample ? u.profile.trustScore : undefined
                }
                sample={u.profile?.trustSample || 0}
                note={
                  u.profile?.trustSample
                    ? `${u.profile.trustSample} transaksi dinilai`
                    : "Anggota baru · data belum cukup"
                }
              />
            </div>
          </section>

          <div className="profile-stats" style={{ gridTemplateColumns: "1fr" }}>
            <div className="tile">
              <b>{items}</b>
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <Package size={14} aria-hidden="true" /> Barang aktif
              </span>
            </div>
            <div className="tile">
              <b>{transactions}</b>
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <ClipboardCheck size={14} aria-hidden="true" /> Transaksi
                selesai
              </span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
