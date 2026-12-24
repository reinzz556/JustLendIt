"use client";

import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";
import Radar from "@/components/Radar";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="state-page">
      <div className="state-card" role="alert">
        <Radar variant="decor" />
        <span className="state-code">Gangguan sementara</span>
        <h1>Ada yang tidak beres.</h1>
        <p className="sub">
          Halaman gagal dimuat. Coba muat ulang. Jika masih gagal, kembali ke
          beranda lalu coba lagi.
        </p>
        <div className="state-actions">
          <button type="button" className="btn" onClick={reset}>
            <RotateCcw size={16} aria-hidden="true" />
            Coba lagi
          </button>
          <Link className="btn secondary" href="/">
            <Home size={16} aria-hidden="true" />
            Ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
