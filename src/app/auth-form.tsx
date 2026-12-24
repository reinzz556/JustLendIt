"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Radar from "@/components/Radar";

const COPY = {
  register: {
    title: "Buat akun",
    text: "Gabung komunitas berbagi di lingkunganmu.",
    submit: "Buat akun",
    busy: "Membuat akun…",
  },
  login: {
    title: "Selamat datang kembali",
    text: "Masuk untuk melihat Quest dan barang di sekitarmu.",
    submit: "Masuk",
    busy: "Memproses…",
  },
  verify: {
    title: "Cek kotak masuk",
    text: "Masukkan kode enam digit yang kami kirim ke emailmu.",
    submit: "Verifikasi email",
    busy: "Memverifikasi…",
  },
  forgot: {
    title: "Atur ulang kata sandi",
    text: "Kami kirim kode sekali pakai ke email terdaftar.",
    submit: "Kirim kode atur ulang",
    busy: "Mengirim…",
  },
  reset: {
    title: "Pilih kata sandi baru",
    text: "Masukkan kode dari email dan kata sandi baru.",
    submit: "Simpan kata sandi",
    busy: "Menyimpan…",
  },
};

export default function AuthForm({
  mode,
}: {
  mode: "register" | "login" | "verify" | "forgot" | "reset";
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [resendBusy, setResendBusy] = useState(false);
  const copy = COPY[mode];

  useEffect(() => {
    if (mode === "verify" || mode === "reset") {
      setEmail(new URLSearchParams(location.search).get("email") || "");
    }
  }, [mode]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const f = new FormData(e.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(f.entries());
    if (mode === "register") body.terms = f.get("terms") === "on";
    if (mode === "login") body.remember = f.get("remember") === "on";
    try {
      const r = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Permintaan gagal.");
      setMessage(j.message || "Selesai.");
      if (mode === "register")
        location.href = `/verify-email?email=${encodeURIComponent(String(body.email))}`;
      if (mode === "login") location.href = "/dashboard";
      if (mode === "reset") location.href = "/login";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Permintaan gagal.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setResendBusy(true);
    setError("");
    setMessage("");
    try {
      const r = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setMessage(j.message || "Kode baru sudah dikirim.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kode gagal dikirim.");
    } finally {
      setResendBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-top">
        <Link className="brand" href="/">
          <span className="brandmark" aria-hidden="true">
            <img src="/brand/logo.png" alt="" />
          </span>
          Just Lend It
        </Link>
        <Link
          className="link"
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            minHeight: 44,
          }}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Beranda
        </Link>
      </div>

      <div className="auth-layout">
        <section className="auth-card" aria-labelledby="auth-title">
          <span className="eyebrow">Borrow Nearby. Share Freely.</span>
          <h1 id="auth-title">{copy.title}</h1>
          <p className="sub">{copy.text}</p>
          <form onSubmit={submit} className="authform">
            {mode === "register" && (
              <>
                <label>
                  Nama lengkap
                  <input
                    required
                    name="name"
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                  />
                </label>
                <label>
                  Username
                  <input
                    required
                    name="username"
                    pattern="[a-zA-Z0-9_]{3,24}"
                    autoComplete="username"
                  />
                </label>
                <label>
                  Email
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                  />
                </label>
              </>
            )}
            {(mode === "login" || mode === "forgot") && (
              <label>
                Email
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                />
              </label>
            )}
            {(mode === "verify" || mode === "reset") && (
              <>
                <label>
                  Email
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label>
                  Kode 6 digit
                  <input
                    required
                    name="otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    className="mono"
                  />
                </label>
              </>
            )}
            {(mode === "register" || mode === "login" || mode === "reset") && (
              <label>
                {mode === "reset" ? "Kata sandi baru" : "Kata sandi"}
                <input
                  required
                  type="password"
                  name="password"
                  minLength={8}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                />
              </label>
            )}
            {mode === "register" && (
              <label>
                Ulangi kata sandi
                <input
                  required
                  type="password"
                  name="confirmPassword"
                  minLength={8}
                  autoComplete="new-password"
                />
              </label>
            )}
            {mode === "register" && (
              <label className="check">
                <input required type="checkbox" name="terms" />
                <span>
                  Saya telah membaca dan menyetujui{" "}
                  <Link href="/terms" target="_blank" rel="noopener noreferrer">
                    Syarat dan Ketentuan
                  </Link>{" "}
                  serta{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Kebijakan Privasi
                  </Link>{" "}
                  Just Lend It.
                </span>
              </label>
            )}
            {mode === "login" && (
              <label className="check">
                <input type="checkbox" name="remember" /> Ingat saya
              </label>
            )}
            {mode === "login" && (
              <p className="helper">
                Dengan masuk, kamu menyetujui{" "}
                <Link className="link" href="/terms">
                  Syarat dan Ketentuan
                </Link>{" "}
                dan{" "}
                <Link className="link" href="/privacy">
                  Kebijakan Privasi
                </Link>
                .
              </p>
            )}
            {error && (
              <div className="formerror" role="alert" aria-live="assertive">
                {error}
              </div>
            )}
            {message && (
              <div className="formsuccess" role="status" aria-live="polite">
                {message}
              </div>
            )}
            <button className="btn block" disabled={busy} aria-busy={busy}>
              {busy && <span className="btn-spinner" aria-hidden="true" />}
              {busy ? copy.busy : copy.submit}
            </button>
          </form>

          {mode === "verify" && (
            <button
              type="button"
              className="textbutton"
              onClick={resend}
              disabled={resendBusy}
            >
              {resendBusy ? "Mengirim ulang…" : "Kirim ulang kode"}
            </button>
          )}

          <div className="auth-links">
            {mode === "login" ? (
              <>
                <Link href="/forgot-password">Lupa kata sandi?</Link>
                <span>
                  Belum punya akun? <Link href="/register">Daftar</Link>
                </span>
              </>
            ) : mode === "register" ? (
              <span>
                Sudah punya akun? <Link href="/login">Masuk</Link>
              </span>
            ) : (
              <Link href="/login">Kembali ke halaman masuk</Link>
            )}
          </div>
        </section>

        <aside className="auth-panel" aria-label="Ilustrasi radar lingkungan">
          <span className="eyebrow">Jaringan tetangga</span>
          <h2 style={{ fontSize: 22, textAlign: "center" }}>
            Berbagi di sekitar, dengan konfirmasi dua pihak.
          </h2>
          <Radar variant="decor" />
          <p className="small" style={{ textAlign: "center" }}>
            Pin pada radar hanya ilustrasi. Lokasi aslimu tidak pernah
            ditampilkan ke pengguna lain.
          </p>
        </aside>
      </div>

      <div className="auth-foot">Just Lend It · justlendit.ryuu-dev.my.id</div>
    </main>
  );
}
