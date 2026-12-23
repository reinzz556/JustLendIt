import { redirect } from "next/navigation";
import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import Radar from "@/components/Radar";
import QuestCard from "@/components/QuestCard";
import ScoreMeter from "@/components/ScoreMeter";
import EmptyState from "@/components/EmptyState";
import LocationCard from "@/app/dashboard/location-card";

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const [items, quests, loans, lends, open] = await Promise.all([
    db.item.count({ where: { ownerId: user.id, status: { not: "ARCHIVED" } } }),
    db.quest.count({
      where: { requesterId: user.id, status: { in: ["OPEN", "CLAIMED", "ACCEPTED", "BORROWED", "RETURN_REQUESTED"] } },
    }),
    db.transaction.count({
      where: { borrowerId: user.id, status: { in: ["ACCEPTED", "MEETING_SCHEDULED", "BORROWED", "RETURN_REQUESTED"] } },
    }),
    db.transaction.count({
      where: { lenderId: user.id, status: { in: ["ACCEPTED", "MEETING_SCHEDULED", "BORROWED", "RETURN_REQUESTED"] } },
    }),
    db.quest.findMany({
      where: { status: "OPEN", expiresAt: { gt: new Date() }, requesterId: { not: user.id } },
      select: { id: true, title: true, itemName: true, category: true, returnDate: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);
  const profile = user.profile;
  return (
    <>
      <AppHeader active="dashboard" role={user.role} />
      <main className="shell">
        <section className="welcome">
          <div>
            <span className="eyebrow">Dashboard komunitas</span>
            <h1>Hai, {profile?.fullName || user.username}</h1>
            <p className="sub">Yuk, lihat apa yang bisa dibantu hari ini.</p>
          </div>
          <Link className="btn" href="/quests/new">
            <Plus size={16} aria-hidden="true" />
            Buat Quest
          </Link>
        </section>

        <section className="dash-grid">
          <div className="activity-card">
            <div style={{ display: "grid", gap: 8 }}>
              <span className="eyebrow">Aktivitas berjalan</span>
              <div className="big">{loans + lends}</div>
              <p className="sub">Transaksi aktif sebagai peminjam maupun pemilik barang.</p>
              <div className="breakdown">
                <span>
                  <b>{loans}</b> pinjaman
                </span>
                <span>
                  <b>{lends}</b> dipinjamkan
                </span>
                <span>
                  <b>{items}</b> barang
                </span>
                <span>
                  <b>{quests}</b> Quest saya
                </span>
              </div>
            </div>
            <Radar variant="decor" />
          </div>

          <div className="dash-side">
            <div className="card">
              <ScoreMeter
                label="Kepercayaan Komunitas"
                value={profile?.trustSample ? profile.trustScore : undefined}
                sample={profile?.trustSample || 0}
                note={profile?.trustSample ? `${profile.trustSample} transaksi dinilai` : "Belum ada transaksi dinilai."}
              />
            </div>
            <div className="stat-pair">
              <div className="stat-tile">
                <span className="label">Peminjam Handal</span>
                <span className="value">
                  {profile?.helpfulPoints || 0}
                  <span> poin</span>
                </span>
                <span className="small">Kontribusi sebagai peminjam</span>
              </div>
              <div className="stat-tile">
                <span className="label">Peminjamkan Handal</span>
                <span className="value">
                  {profile?.lenderScore || 0}
                  <span> poin</span>
                </span>
                <span className="small">Kontribusi sebagai pemilik</span>
              </div>
            </div>
          </div>
        </section>

        <LocationCard
          initial={{
            latitude: profile?.locationLatitude ?? null,
            longitude: profile?.locationLongitude ?? null,
            publicLocation: profile?.publicLocation ?? null,
            addressLine: profile?.addressLine ?? null,
            village: profile?.village ?? null,
            district: profile?.district ?? null,
            city: profile?.city ?? null,
            province: profile?.province ?? null,
            postalCode: profile?.postalCode ?? null,
          }}
        />

        <div className="sectionhead">
          <h2>Quest yang baru dibuka</h2>
          <Link className="link" href="/quests">
            Jelajahi semua →
          </Link>
        </div>
        {open.length ? (
          <div className="quest-grid">
            {open.map((q) => (
              <QuestCard key={q.id} quest={q} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Compass}
            title="Belum ada Quest terbuka"
            description="Coba lagi nanti atau buat Quest baru untuk barang yang kamu butuhkan."
          >
            <Link className="btn" href="/quests/new">
              Buat Quest
            </Link>
          </EmptyState>
        )}
      </main>
    </>
  );
}
