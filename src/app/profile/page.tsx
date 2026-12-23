import { redirect } from "next/navigation";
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
            <p className="sub">Kamu mengatur informasi yang dibagikan ke komunitas dan lokasi perkiraan untuk pencarian.</p>
          </div>
        </div>
        <ProfileForm />
      </main>
    </>
  );
}
