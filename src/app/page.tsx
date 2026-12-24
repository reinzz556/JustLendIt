import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  HandHeart,
  History,
  MailCheck,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import Radar from "@/components/Radar";
import { currentUser } from "@/lib/security";

const SAMPLE_PINS = [
  { label: "Bor", top: 28, left: 32, tone: "cyan" as const },
  { label: "Tangga", top: 22, left: 68, tone: "lime" as const },
  { label: "Tenda", top: 62, left: 76, tone: "coral" as const },
  { label: "Proyektor", top: 70, left: 40, tone: "cyan" as const },
  { label: "Mixer", top: 58, left: 20, tone: "lime" as const },
  { label: "Kursi lipat", top: 46, left: 56, tone: "coral" as const },
];

const SAMPLE_QUESTS = [
  {
    title: "Butuh bor listrik untuk rak buku",
    category: "Elektronik",
    distance: "1,2 km",
  },
  {
    title: "Pinjam tangga lipat 2 meter",
    category: "Peralatan Rumah",
    distance: "0,8 km",
  },
  {
    title: "Tenda kemah untuk akhir pekan",
    category: "Peralatan Outdoor",
    distance: "3,4 km",
  },
  {
    title: "Proyektor untuk acara RT",
    category: "Elektronik",
    distance: "2,1 km",
  },
  {
    title: "Mixer untuk bikin kue",
    category: "Peralatan Rumah",
    distance: "1,6 km",
  },
  {
    title: "Kursi lipat tambahan 4 buah",
    category: "Peralatan Rumah",
    distance: "2,9 km",
  },
];

const STEPS = [
  {
    title: "Buat Quest",
    text: "Tulis barang yang kamu butuhkan, tanggal pinjam, dan radius pencarian.",
  },
  {
    title: "Pilih pemilik",
    text: "Pemilik barang di sekitar menawarkan barangnya untuk Quest milikmu.",
  },
  {
    title: "Serah terima dua pihak",
    text: "Peminjam dan pemilik sama-sama mengonfirmasi barang sudah diserahkan.",
  },
  {
    title: "Kembalikan",
    text: "Peminjam mengajukan pengembalian, lalu pemilik mengonfirmasi barang kembali.",
  },
];

export default async function Home() {
  const user = await currentUser();
  return (
    <div className="landing">
      <header className="appheader">
        <div className="header-inner" style={{ padding: 0 }}>
          <Link className="brand" href="/" aria-label="Just Lend It — Beranda">
            <span className="brandmark" aria-hidden="true">
              <img src="/brand/logo.png" alt="" />
            </span>
            Just Lend It
          </Link>
          <nav className="nav" aria-label="Navigasi halaman">
            <a className="nav-link" href="#cara">
              Cara kerja
            </a>
            <a className="nav-link" href="#aman">
              Berbagi dengan aman
            </a>
          </nav>
          <div className="header-actions">
            {user ? (
              <Link className="btn" href="/dashboard">
                Buka dashboard
              </Link>
            ) : (
              <>
                <Link className="btn secondary" href="/login">
                  Masuk
                </Link>
                <Link className="btn" href="/register">
                  Gabung
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">Borrow Nearby. Share Freely.</span>
            <h1>Butuh sesuatu sebentar? Pinjam aja dari orang sekitarmu.</h1>
            <p className="sub">
              Temukan barang yang kamu perlukan, tawarkan barang yang jarang
              dipakai, dan tumbuhkan kebiasaan berbagi di lingkunganmu.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/quests">
                Jelajahi Quest <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                className="btn secondary"
                href={user ? "/dashboard" : "/register"}
              >
                {user ? "Buka dashboard" : "Mulai berbagi"}
              </Link>
            </div>
            <span className="hero-note">
              <MapPin size={14} aria-hidden="true" />
              Berbagi berbasis radius lingkungan
            </span>
          </div>
          <div className="radar-wrap">
            <Radar variant="hero" pins={SAMPLE_PINS} />
            <p className="radar-caption">
              <strong>Contoh tampilan</strong>
              <span>
                Pin contoh: bor, tangga, tenda, proyektor, mixer, kursi lipat.
                Bukan lokasi pengguna.
              </span>
            </p>
          </div>
        </section>

        <section className="ticker-section" aria-labelledby="ticker-title">
          <div className="ticker-head">
            <div>
              <span className="eyebrow">Sekilas</span>
              <h2 id="ticker-title">Contoh Quest</h2>
            </div>
            <span className="small">
              Arahkan kursor atau fokus untuk menjeda.
            </span>
          </div>
          <div
            className="ticker"
            role="group"
            aria-label="Contoh Quest berjalan. Fokus untuk menjeda."
            tabIndex={0}
          >
            <div className="ticker-track">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  style={{ display: "flex", gap: 12 }}
                  aria-hidden={copy === 1 ? true : undefined}
                >
                  {SAMPLE_QUESTS.map((q) => (
                    <span className="ticker-item" key={`${copy}-${q.title}`}>
                      <span>{q.title}</span>
                      <span className="small">{q.category}</span>
                      <span className="mono">{q.distance}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="cara" aria-labelledby="cara-title">
          <div className="sectionhead">
            <div>
              <span className="eyebrow">Cara kerja</span>
              <h2 id="cara-title">Empat langkah dari Quest sampai kembali</h2>
            </div>
          </div>
          <ol className="steps">
            {STEPS.map((step, i) => (
              <li className="step" key={step.title}>
                <span className="step-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p className="sub">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="section" id="aman" aria-labelledby="aman-title">
          <div className="sectionhead">
            <div>
              <span className="eyebrow">Berbagi dengan aman</span>
              <h2 id="aman-title">Pengaman yang sudah berjalan</h2>
            </div>
          </div>
          <div className="bento">
            <article className="bento-item wide">
              <span className="bento-icon" aria-hidden="true">
                <MailCheck size={20} />
              </span>
              <h3>Verifikasi email</h3>
              <p className="sub">
                Akun aktif setelah alamat email diverifikasi dengan kode sekali
                pakai. Kode punya masa berlaku dan dibatasi jumlah percobaannya.
              </p>
            </article>
            <article className="bento-item">
              <span className="bento-icon" aria-hidden="true">
                <ClipboardCheck size={20} />
              </span>
              <h3>Konfirmasi dua pihak</h3>
              <p className="sub">
                Penyerahan dan pengembalian barang baru dianggap selesai jika
                kedua pihak mengonfirmasi.
              </p>
            </article>
            <article className="bento-item">
              <span className="bento-icon" aria-hidden="true">
                <History size={20} />
              </span>
              <h3>Riwayat transaksi</h3>
              <p className="sub">
                Setiap tahap tercatat dengan waktu dan pelakunya, dari serah
                terima sampai pengembalian.
              </p>
            </article>
            <article className="bento-item wide">
              <span className="bento-icon" aria-hidden="true">
                <ShieldAlert size={20} />
              </span>
              <h3>Permasalahan</h3>
              <p className="sub">
                Jika ada kendala, salah satu pihak bisa membuka permasalahan
                sebelum transaksi selesai. Tim komunitas meninjau laporan lewat
                panel moderasi.
              </p>
            </article>
          </div>
          <div
            className="section"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              alignItems: "center",
            }}
          >
            <Link className="btn" href={user ? "/dashboard" : "/register"}>
              <HandHeart size={16} aria-hidden="true" />
              {user ? "Buka dashboard" : "Mulai berbagi"}
            </Link>
            <Link className="btn ghost" href="/quests">
              Jelajahi Quest
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
