import { redirect } from "next/navigation";
import Link from "next/link";
import { currentUser } from "@/lib/security";
import ProfileForm from "@/app/profile/profile-form";
import AppHeader from "@/components/AppHeader";

export default async function Profile() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return (
    <>
      <AppHeader active="profile" role={user.role} />
      <main className="shell" style={{ maxWidth: 860 }}>
        <div className="page-head">
          <div>
            <span className="eyebrow">Akun</span>
            <h1>Profil & privasi</h1>
            <p className="sub">
              Kamu mengatur informasi yang dibagikan ke komunitas dan lokasi
              perkiraan untuk pencarian.
            </p>
          </div>
        </div>
        <ProfileForm />
        <section className="card section" aria-labelledby="legal-title">
          <div className="card-head">
            <h2 className="card-title" id="legal-title">
              Dokumen legal
            </h2>
          </div>
          <p className="sub">
            Baca ketentuan penggunaan dan kebijakan privasi yang berlaku untuk
            akunmu.
          </p>
          <div className="toolbar" style={{ marginTop: 12 }}>
            <Link className="btn secondary" href="/terms">
              Syarat dan Ketentuan
            </Link>
            <Link className="btn secondary" href="/privacy">
              Kebijakan Privasi
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
