import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { currentUser } from "@/lib/security";
import { ItemForm } from "@/app/quest-form";
import AppHeader from "@/components/AppHeader";

export default async function NewItem() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return (
    <>
      <AppHeader active="items" role={user.role} />
      <main className="shell" style={{ maxWidth: 820 }}>
        <div className="page-head">
          <div>
            <Link
              className="link"
              href="/items"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Barang saya
            </Link>
            <h1 style={{ marginTop: 8 }}>Tambah barang</h1>
            <p className="sub">Ceritakan barang yang siap dipinjamkan.</p>
          </div>
        </div>
        <ItemForm />
      </main>
    </>
  );
}
