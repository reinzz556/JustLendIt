import Link from "next/link";
import { OWNER_EMAIL } from "@/config/site";

export default function SiteFooter() {
  return (
    <footer className="sitefooter">
      <div className="sitefooter-inner">
        <div className="sitefooter-brand">
          <Link className="brand" href="/" aria-label="Just Lend It — Beranda">
            <span className="brandmark" aria-hidden="true">
              <img src="/brand/logo.png" alt="" />
            </span>
            Just Lend It
          </Link>
          <p>
            Platform komunitas untuk saling meminjamkan barang di sekitar.
            Borrow Nearby. Share Freely.
          </p>
        </div>

        <nav className="sitefooter-col" aria-label="Navigasi jelajahi">
          <h2>Jelajahi</h2>
          <ul>
            <li>
              <Link href="/#cara">Cara kerja</Link>
            </li>
            <li>
              <Link href="/terms#layanan-peminjaman">Cara pakai</Link>
            </li>
            <li>
              <Link href="/login">Masuk</Link>
            </li>
          </ul>
        </nav>

        <nav className="sitefooter-col" aria-label="Navigasi legal">
          <h2>Legal</h2>
          <ul>
            <li>
              <Link href="/terms">Syarat dan Ketentuan</Link>
            </li>
            <li>
              <Link href="/privacy">Kebijakan Privasi</Link>
            </li>
          </ul>
        </nav>

        <div className="sitefooter-col">
          <h2>Kontak</h2>
          <ul>
            <li>Owner</li>
            <li>
              <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="sitefooter-bottom">
        <span>© Just Lend It · Borrow Nearby. Share Freely.</span>
        <span>
          Dibuat untuk komunitas berbagi barang di lingkungan sekitar.
        </span>
      </div>
    </footer>
  );
}
