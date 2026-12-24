import Link from "next/link";
import { Home, Radar as RadarIcon } from "lucide-react";
import Radar from "@/components/Radar";

export default function NotFound() {
  return (
    <div className="state-page">
      <div className="state-card">
        <Radar variant="decor" />
        <span className="state-code">404 · Tidak ditemukan</span>
        <h1>Halaman ini tidak ada di radar.</h1>
        <p className="sub">
          Tautan mungkin salah atau halamannya sudah dipindahkan. Coba kembali
          ke beranda atau jelajahi Quest.
        </p>
        <div className="state-actions">
          <Link className="btn" href="/dashboard">
            <Home size={16} aria-hidden="true" />
            Ke beranda
          </Link>
          <Link className="btn secondary" href="/quests">
            <RadarIcon size={16} aria-hidden="true" />
            Jelajahi Quest
          </Link>
        </div>
      </div>
    </div>
  );
}
