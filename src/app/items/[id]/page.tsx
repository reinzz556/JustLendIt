import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImageOff } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import ItemActions from "@/app/items/[id]/item-actions";
import AppHeader from "@/components/AppHeader";
import CategoryChip from "@/components/CategoryChip";
import StatusBadge from "@/components/StatusBadge";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const u = await currentUser();
  if (!u) redirect("/login");
  const { id } = await params;
  const item = await db.item.findFirst({
    where: { id, ownerId: u.id },
    include: {
      images: { orderBy: { position: "asc" } },
      transactions: {
        select: {
          id: true,
          status: true,
          expectedReturnDate: true,
          completedAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
  if (!item) notFound();
  return (
    <>
      <AppHeader active="items" role={u.role} />
      <main className="shell">
        <Link
          className="link"
          href="/items"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Barang saya
        </Link>
        <div className="detail-grid">
          <div className="stack-lg" style={{ minWidth: 0 }}>
            <section className="card detail-card">
              <div className="detail-meta">
                <CategoryChip category={item.category} />
                <StatusBadge status={item.status} kind="item" />
                <span className="small mono">
                  Durasi {item.minDays}–{item.maxDays} hari
                </span>
              </div>
              <h1>{item.name}</h1>
              <p className="sub">Kondisi: {item.condition}</p>
              <p className="detail-desc">{item.description}</p>
              {item.terms && (
                <div className="reason-box">
                  <span className="label">Aturan peminjaman</span>
                  <span>{item.terms}</span>
                </div>
              )}
            </section>

            <section className="card detail-card">
              <h2 className="card-title">Foto barang</h2>
              {item.images.length ? (
                <div className="item-photos">
                  {item.images.map((img, idx) => (
                    <div className="item-photo" key={img.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/item-images/${img.id}`}
                        alt={`${item.name} foto ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty" style={{ padding: 20 }}>
                  <span className="empty-icon" aria-hidden="true">
                    <ImageOff size={20} />
                  </span>
                  <p className="sub">Belum ada foto untuk barang ini.</p>
                </div>
              )}
            </section>
          </div>

          <aside className="detail-side">
            <ItemActions id={id} status={item.status} />
            <section className="card detail-card">
              <h2 className="card-title">Riwayat peminjaman</h2>
              {item.transactions.length ? (
                <ul className="event-list">
                  {item.transactions.map((t) => (
                    <li className="event-row" key={t.id}>
                      <span className="event-dot" aria-hidden="true" />
                      <div style={{ display: "grid", gap: 4 }}>
                        <StatusBadge status={t.status} kind="transaction" />
                        <span className="event-time">
                          Kembali{" "}
                          {t.expectedReturnDate.toLocaleDateString("id-ID")}
                          {t.completedAt
                            ? ` · selesai ${t.completedAt.toLocaleDateString("id-ID")}`
                            : ""}
                        </span>
                        <Link className="link" href={`/transactions/${t.id}`}>
                          Detail transaksi →
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sub">Belum pernah dipinjamkan.</p>
              )}
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}
