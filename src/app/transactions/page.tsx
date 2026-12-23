import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";

export default async function Transactions() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const rows = await db.transaction.findMany({
    where: { OR: [{ borrowerId: u.id }, { lenderId: u.id }] },
    include: { quest: { select: { title: true, itemName: true } }, item: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <AppHeader active="transactions" role={u.role} />
      <main className="shell">
        <div className="page-head">
          <div>
            <span className="eyebrow">Riwayat</span>
            <h1>Transaksi</h1>
            <p className="sub">Pantau serah terima dan pengembalian barang yang sedang berjalan maupun yang sudah selesai.</p>
          </div>
        </div>
        {rows.length ? (
          <div className="tx-list">
            {rows.map((t) => (
              <Link className="tx-row" href={`/transactions/${t.id}`} key={t.id}>
                <div className="tx-main">
                  <h3>{t.quest.title || t.quest.itemName}</h3>
                  <div className="tx-meta">
                    <span>{t.item.name}</span>
                    <span>Sebagai {t.borrowerId === u.id ? "peminjam" : "pemilik barang"}</span>
                    <span className="mono">Kembali {t.expectedReturnDate.toLocaleDateString("id-ID")}</span>
                  </div>
                </div>
                <div className="tx-side">
                  <StatusBadge status={t.status} kind="transaction" />
                  <ArrowRight size={16} aria-hidden="true" />
                </div>
              </Link>
            ))}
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
