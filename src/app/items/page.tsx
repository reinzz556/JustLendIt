import { redirect } from "next/navigation";
import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import ItemCard from "@/components/ItemCard";
import EmptyState from "@/components/EmptyState";

export default async function Items() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const items = await db.item.findMany({
    where: { ownerId: u.id, status: { not: "ARCHIVED" } },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });
  return (
    <>
      <AppHeader active="items" role={u.role} />
      <main className="shell">
        <div className="page-head">
          <div>
            <span className="eyebrow">Koleksi berbagi</span>
            <h1>Barang saya</h1>
            <p className="sub">
              Barang yang siap kamu pinjamkan ke tetangga di sekitar.
            </p>
          </div>
          <Link className="btn" href="/items/new">
            <Plus size={16} aria-hidden="true" />
            Tambah barang
          </Link>
        </div>
        {items.length ? (
          <section className="item-grid" aria-label="Daftar barang">
            {items.map((i) => (
              <ItemCard
                key={i.id}
                item={{
                  id: i.id,
                  name: i.name,
                  category: i.category,
                  condition: i.condition,
                  status: i.status,
                  imageId: i.images[0]?.id || null,
                }}
              />
            ))}
          </section>
        ) : (
          <EmptyState
            icon={Package}
            title="Belum ada barang"
            description="Tambahkan barang yang bisa dipakai tetangga di sekitar. Foto membantu mereka mengenali barangmu."
          >
            <Link className="btn" href="/items/new">
              Tambah barang
            </Link>
          </EmptyState>
        )}
      </main>
    </>
  );
}
