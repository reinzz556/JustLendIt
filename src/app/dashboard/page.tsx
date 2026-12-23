import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Compass, Plus } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import Radar from "@/components/Radar";
import QuestCard from "@/components/QuestCard";
import QuestRow from "@/components/QuestRow";
import TransactionRow from "@/components/TransactionRow";
import ScoreMeter from "@/components/ScoreMeter";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LocationCard from "@/app/dashboard/location-card";

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const [items, quests, loans, lends, open, myQuests, myOffers, upcoming, active, lenderUpcoming, lenderActive] =
    await Promise.all([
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
    db.quest.findMany({
      where: {
        requesterId: user.id,
        status: {
          in: [
            "OPEN",
            "CLAIMED",
            "AWAITING_APPROVAL",
            "ACCEPTED",
            "MEETING_SCHEDULED",
            "IN_PROGRESS",
            "BORROWED",
            "RETURN_PENDING",
            "RETURN_REQUESTED",
          ],
        },
      },
      include: { claim: { include: { item: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.questClaim.findMany({
      where: { lenderId: user.id, status: "PENDING" },
      include: {
        quest: { select: { id: true, title: true, itemName: true, status: true } },
        item: { select: { name: true } },
      },
      orderBy: { claimedAt: "desc" },
      take: 5,
    }),
    db.transaction.findMany({
      where: { borrowerId: user.id, status: { in: ["ACCEPTED", "MEETING_SCHEDULED"] } },
      include: { quest: { select: { title: true, itemName: true } }, item: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.transaction.findMany({
      where: { borrowerId: user.id, status: { in: ["BORROWED", "RETURN_REQUESTED"] } },
      include: { quest: { select: { title: true, itemName: true } }, item: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.transaction.findMany({
      where: { lenderId: user.id, status: { in: ["ACCEPTED", "MEETING_SCHEDULED"] } },
      include: { quest: { select: { title: true, itemName: true } }, item: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.transaction.findMany({
      where: { lenderId: user.id, status: { in: ["BORROWED", "RETURN_REQUESTED"] } },
      include: { quest: { select: { title: true, itemName: true } }, item: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);
  const profile = user.profile;
  const txRow = (t: (typeof upcoming)[number], roleLabel: string) => ({
    id: t.id,
    title: t.quest.title || t.quest.itemName,
    itemName: t.item.name,
    roleLabel,
    expectedReturnDate: t.expectedReturnDate,
    status: t.status,
  });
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

        <div className="sectionhead" id="quest-saya">
          <h2>Quest saya</h2>
          <Link className="link" href="/quests">
            Lihat semua →
          </Link>
        </div>
        {myQuests.length ? (
          <div className="tx-list" style={{ marginBottom: 22 }}>
            {myQuests.map((q) => (
              <QuestRow
                key={q.id}
                quest={{
                  id: q.id,
                  title: q.title,
                  itemName: q.itemName,
                  category: q.category,
                  status: q.status,
                  returnDate: q.returnDate,
                  claim: q.claim ? { status: q.claim.status, item: { name: q.claim.item.name } } : null,
                }}
              />
            ))}
          </div>
        ) : (
          <p className="sub" style={{ marginBottom: 22 }}>
            Belum ada Quest aktif. Quest yang kamu buat akan muncul di sini dan bisa ditinjau saat ada tawaran barang.
          </p>
        )}

        {myOffers.length > 0 && (
          <>
            <div className="sectionhead">
              <h2>Tawaran barang terkirim</h2>
              <Link className="link" href="/items">
                Barang saya →
              </Link>
            </div>
            <div className="tx-list" style={{ marginBottom: 22 }}>
              {myOffers.map((o) => (
                <Link key={o.id} className="tx-row" href={`/quests/${o.quest.id}`}>
                  <div className="tx-main">
                    <h3>{o.item.name}</h3>
                    <div className="tx-meta">
                      <span>Untuk Quest: {o.quest.title || o.quest.itemName}</span>
                      <span>Menunggu jawaban peminta</span>
                    </div>
                  </div>
                  <div className="tx-side">
                    <StatusBadge status={o.quest.status} kind="quest" />
                    <ArrowRight size={16} aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        <div className="sectionhead">
          <h2>Barang yang akan di pinjam</h2>
          <Link className="link" href="/transactions/akan-dipinjam">
            Buka halaman →
          </Link>
        </div>
        {upcoming.length ? (
          <div className="tx-list" style={{ marginBottom: 22 }}>
            {upcoming.map((t) => (
              <TransactionRow key={t.id} tx={txRow(t, "Sebagai peminjam")} />
            ))}
          </div>
        ) : (
          <p className="sub" style={{ marginBottom: 22 }}>
            Belum ada barang yang akan di pinjam. Terima tawaran barang dari Quest-mu untuk memulai.
          </p>
        )}

        <div className="sectionhead">
          <h2>Barang yang sedang ku pinjam</h2>
          <Link className="link" href="/transactions/sedang-dipinjam">
            Buka halaman →
          </Link>
        </div>
        {active.length ? (
          <div className="tx-list" style={{ marginBottom: 22 }}>
            {active.map((t) => (
              <TransactionRow key={t.id} tx={txRow(t, "Sebagai peminjam")} />
            ))}
          </div>
        ) : (
          <p className="sub" style={{ marginBottom: 22 }}>
            Belum ada barang yang sedang ku pinjam.
          </p>
        )}

        {lenderUpcoming.length > 0 && (
          <>
            <div className="sectionhead">
              <h2>Barang yang akan kamu pinjamkan</h2>
              <Link className="link" href="/transactions">
                Buka halaman →
              </Link>
            </div>
            <div className="tx-list" style={{ marginBottom: 22 }}>
              {lenderUpcoming.map((t) => (
                <TransactionRow key={t.id} tx={txRow(t, "Sebagai pemilik barang")} />
              ))}
            </div>
          </>
        )}

        {lenderActive.length > 0 && (
          <>
            <div className="sectionhead">
              <h2>Barang yang sedang dipinjamkan</h2>
              <Link className="link" href="/transactions">
                Buka halaman →
              </Link>
            </div>
            <div className="tx-list" style={{ marginBottom: 22 }}>
              {lenderActive.map((t) => (
                <TransactionRow key={t.id} tx={txRow(t, "Sebagai pemilik barang")} />
              ))}
            </div>
          </>
        )}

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
