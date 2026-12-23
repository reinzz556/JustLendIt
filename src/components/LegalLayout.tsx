import Link from "next/link";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { currentUser } from "@/lib/security";
import { LEGAL_UPDATED, LEGAL_VERSION } from "@/lib/legal";

export type LegalTocItem = { id: string; label: string };

export default async function LegalLayout({
  eyebrow,
  title,
  intro,
  toc,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  toc: LegalTocItem[];
  children: React.ReactNode;
}) {
  const user = await currentUser();
  return (
    <div className="legal-page">
      <header className="appheader">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="Just Lend It — Beranda">
            <span className="brandmark" aria-hidden="true">
              <HeartHandshake size={18} />
            </span>
            Just Lend It
          </Link>
          <div className="header-actions">
            <Link className="btn secondary" href="/">
              Beranda
            </Link>
            {user ? (
              <Link className="btn" href="/dashboard">
                Buka dashboard
              </Link>
            ) : (
              <Link className="btn" href="/login">
                Masuk
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="legal-shell">
        <Link className="link legal-back" href="/">
          <ArrowLeft size={15} aria-hidden="true" />
          Kembali ke beranda
        </Link>
        <div className="legal-head">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="sub">{intro}</p>
          <div className="legal-meta">
            <span>
              Terakhir diperbarui: <strong>{LEGAL_UPDATED}</strong>
            </span>
            <span>
              Versi dokumen: <strong>{LEGAL_VERSION}</strong>
            </span>
          </div>
        </div>

        <p className="legal-note" role="note">
          <strong>Catatan draf:</strong> dokumen ini adalah draf operasional Just Lend It dan bukan pengganti pemeriksaan
          ahli hukum. Identitas penyelenggara dan kanal kontak resmi belum ditetapkan dan perlu dikonfirmasi pengelola
          sebelum dokumen ini dinyatakan final.
        </p>

        <div className="legal-layout">
          <nav className="legal-toc card" aria-label="Daftar isi">
            <h2 className="legal-toc-title">Daftar isi</h2>
            <ol>
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="legal-content">{children}</div>
        </div>

        <div className="legal-back-bottom">
          <Link className="btn secondary" href="/">
            <ArrowLeft size={15} aria-hidden="true" />
            Kembali ke beranda
          </Link>
        </div>
      </main>

      <footer className="site-footer legal-footer">
        <span>Just Lend It · Borrow Nearby. Share Freely.</span>
        <span>
          <Link className="link" href="/terms">
            Syarat dan Ketentuan
          </Link>{" "}
          ·{" "}
          <Link className="link" href="/privacy">
            Kebijakan Privasi
          </Link>
        </span>
      </footer>
    </div>
  );
}
