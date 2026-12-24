import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import EmptyState from "@/components/EmptyState";
import TransactionRow from "@/components/TransactionRow";

export default async function ActiveBorrows() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const rows = await db.transaction.findMany({
    where: {
      borrowerId: u.id,
      status: { in: ["BORROWED", "RETURN_REQUESTED"] },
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
            <h1>Barang yang sedang ku pinjam</h1>
            <p className="sub">
              Barang yang sudah kamu terima dan belum dikembalikan.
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
            icon={PackageOpen}
            title="Belum ada barang yang sedang ku pinjam"
            description="Barang akan muncul di sini setelah serah terima dikonfirmasi kedua pihak."
          >
            <Link className="btn" href="/transactions/akan-dipinjam">
              Lihat barang yang akan di pinjam
            </Link>
          </EmptyState>
        )}
      </main>
    </>
  );
}
