import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import EmptyState from "@/components/EmptyState";
import TransactionRow from "@/components/TransactionRow";

const UPCOMING = ["ACCEPTED", "MEETING_SCHEDULED"];
const ACTIVE = ["BORROWED", "RETURN_REQUESTED"];

export default async function Transactions() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const rows = await db.transaction.findMany({
    where: { OR: [{ borrowerId: u.id }, { lenderId: u.id }] },
    include: {
      quest: { select: { title: true, itemName: true } },
      item: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const upcoming = rows.filter(
    (t) => t.borrowerId === u.id && UPCOMING.includes(t.status),
  );
  const active = rows.filter(
    (t) => t.borrowerId === u.id && ACTIVE.includes(t.status),
  );
  const lenderUpcoming = rows.filter(
    (t) => t.lenderId === u.id && UPCOMING.includes(t.status),
  );
  const lenderActive = rows.filter(
    (t) => t.lenderId === u.id && ACTIVE.includes(t.status),
  );
  const grouped = new Set(
    [...upcoming, ...active, ...lenderUpcoming, ...lenderActive].map(
      (t) => t.id,
    ),
  );
  const history = rows.filter((t) => !grouped.has(t.id));

  const row = (t: (typeof rows)[number]) => ({
    id: t.id,
    title: t.quest.title || t.quest.itemName,
    itemName: t.item.name,
    roleLabel:
      t.borrowerId === u.id ? "Sebagai peminjam" : "Sebagai pemilik barang",
    expectedReturnDate: t.expectedReturnDate,
    status: t.status,
  });

  return (
    <>
      <AppHeader active="transactions" role={u.role} />
      <main className="shell">
        <div className="page-head">
          <div>
            <span className="eyebrow">Riwayat</span>
            <h1>Transaksi</h1>
            <p className="sub">
              Pantau serah terima dan pengembalian barang yang sedang berjalan
              maupun yang sudah selesai.
            </p>
          </div>
        </div>
        {rows.length ? (
          <div className="stack-lg">
            {upcoming.length > 0 && (
              <section className="stack" style={{ gap: 12 }}>
                <div className="sectionhead">
                  <h2>Barang yang akan di pinjam</h2>
                  <Link className="link" href="/transactions/akan-dipinjam">
                    Buka halaman <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
                <div className="tx-list">
                  {upcoming.map((t) => (
                    <TransactionRow key={t.id} tx={row(t)} />
                  ))}
                </div>
              </section>
            )}
            {active.length > 0 && (
              <section className="stack" style={{ gap: 12 }}>
                <div className="sectionhead">
                  <h2>Barang yang sedang ku pinjam</h2>
                  <Link className="link" href="/transactions/sedang-dipinjam">
                    Buka halaman <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
                <div className="tx-list">
                  {active.map((t) => (
                    <TransactionRow key={t.id} tx={row(t)} />
                  ))}
                </div>
              </section>
            )}
            {lenderUpcoming.length > 0 && (
              <section className="stack" style={{ gap: 12 }}>
                <div className="sectionhead">
                  <h2>Barang yang akan kamu pinjamkan</h2>
                </div>
                <div className="tx-list">
                  {lenderUpcoming.map((t) => (
                    <TransactionRow key={t.id} tx={row(t)} />
                  ))}
                </div>
              </section>
            )}
            {lenderActive.length > 0 && (
              <section className="stack" style={{ gap: 12 }}>
                <div className="sectionhead">
                  <h2>Barang yang sedang dipinjamkan</h2>
                </div>
                <div className="tx-list">
                  {lenderActive.map((t) => (
                    <TransactionRow key={t.id} tx={row(t)} />
                  ))}
                </div>
              </section>
            )}
            {history.length > 0 && (
              <section className="stack" style={{ gap: 12 }}>
                <div className="sectionhead">
                  <h2>Riwayat transaksi</h2>
                </div>
                <div className="tx-list">
                  {history.map((t) => (
                    <TransactionRow key={t.id} tx={row(t)} />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="Belum ada transaksi"
            description="Saat Quest diterima oleh pemilik barang, transaksinya akan muncul di sini."
          >
            <Link className="btn" href="/quests">
              Jelajahi Quest
            </Link>
          </EmptyState>
        )}
      </main>
    </>
  );
}
