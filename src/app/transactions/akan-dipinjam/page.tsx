import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarClock } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import EmptyState from "@/components/EmptyState";
import TransactionRow from "@/components/TransactionRow";

export default async function UpcomingBorrows() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const rows = await db.transaction.findMany({
    where: {
      borrowerId: u.id,
      status: { in: ["ACCEPTED", "MEETING_SCHEDULED"] },
    },
    include: {
      quest: { select: { title: true, itemName: true } },
      item: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <AppHeader active="transactions" role={u.role} />
      <main className="shell">
        <div className="page-head">
          <div>
            <Link
              className="link"
              href="/transactions"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Semua transaksi
            </Link>
            <span className="eyebrow" style={{ marginTop: 10 }}>
              Pinjaman
            </span>
            <h1>Barang yang akan di pinjam</h1>
            <p className="sub">
              Barang yang sudah disetujui dan menunggu serah terima.
            </p>
          </div>
        </div>
        {rows.length ? (
          <div className="tx-list">
            {rows.map((t) => (
              <TransactionRow
                key={t.id}
                tx={{
                  id: t.id,
                  title: t.quest.title || t.quest.itemName,
                  itemName: t.item.name,
                  roleLabel: "Sebagai peminjam",
                  expectedReturnDate: t.expectedReturnDate,
                  status: t.status,
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CalendarClock}
            title="Belum ada barang yang akan di pinjam"
            description="Barang akan muncul di sini setelah kamu menerima tawaran barang dari pemilik."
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
