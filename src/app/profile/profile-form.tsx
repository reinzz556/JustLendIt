"use client";

import { useEffect, useState } from "react";
import { MapPin, ShieldCheck } from "lucide-react";
import Skeleton from "@/components/Skeleton";

type P = {
  fullName: string;
  username: string;
  bio: string | null;
  publicLocation: string | null;
  searchRadiusKm: number;
  showActivity: boolean;
};

const RADII = [1, 3, 5, 10, 15, 25];

export default function ProfileForm() {
  const [p, setP] = useState<P>();
  const [notice, setN] = useState("");
  const [busy, setB] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then(setP)
      .catch(() => setN("Profil gagal dimuat."));
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!p) return;
    setB(true);
    setN("");
    const f = new FormData(e.currentTarget);
    const d = {
      fullName: f.get("fullName"),
      username: f.get("username"),
      bio: f.get("bio"),
      publicLocation: f.get("publicLocation"),
      searchRadiusKm: Number(f.get("searchRadiusKm")),
      showActivity: f.get("showActivity") === "on",
    };
    try {
      const r = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(d),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setN("Profil tersimpan.");
    } catch (e) {
      setN(e instanceof Error ? e.message : "Gagal menyimpan profil.");
    } finally {
      setB(false);
    }
  }

  async function location() {
    if (!navigator.geolocation) {
      setN("Browser ini tidak mendukung lokasi.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await fetch("/api/profile", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            }),
          });
          const j = await r.json().catch(() => null);
          setN(
            r.ok
              ? "Lokasi perkiraan tersimpan secara privat."
              : j?.error || "Lokasi gagal disimpan.",
          );
        } catch {
          setN("Lokasi gagal disimpan. Periksa koneksi lalu coba lagi.");
        }
      },
      () =>
        setN(
          "Izin lokasi tidak diberikan. Kamu tetap bisa mengisi wilayah manual.",
        ),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  async function clear() {
    const r = await fetch("/api/profile", { method: "DELETE" });
    setN(r.ok ? "Lokasi privat dihapus." : "Lokasi gagal dihapus.");
  }

  if (!p) {
    return (
      <div className="card" aria-busy="true">
        <span className="sr-only">Memuat profil…</span>
        <Skeleton count={4} />
        {notice && (
          <p className="formerror" role="alert" aria-live="assertive">
            {notice}
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="authform" onSubmit={save}>
      <fieldset className="form-section">
        <legend>Identitas</legend>
        <div className="form-grid">
          <label>
            Nama tampilan
            <input
              name="fullName"
              defaultValue={p.fullName}
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
            />
          </label>
          <label>
            Username
            <input
              name="username"
              defaultValue={p.username}
              required
              pattern="[a-zA-Z0-9_]{3,24}"
              autoComplete="username"
            />
          </label>
        </div>
        <label>
          Bio singkat
          <textarea name="bio" defaultValue={p.bio || ""} maxLength={280} />
        </label>
        <p className="helper">
          Nama, username, bio, dan wilayah yang ditampilkan bisa dilihat anggota
          komunitas lain.
        </p>
      </fieldset>

      <fieldset className="form-section">
        <legend>Privasi</legend>
        <label className="check">
          <input
            type="checkbox"
            name="showActivity"
            defaultChecked={p.showActivity}
          />{" "}
          Tampilkan aktivitas aman di profil
        </label>
        <div className="reason-box">
          <span
            className="label"
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <ShieldCheck size={14} aria-hidden="true" /> Catatan privasi
          </span>
          <span className="small">
            Koordinat hanya dipakai untuk pencarian radius dan tidak dikirim ke
            profil publik. Lokasi browser bukan verifikasi alamat.
          </span>
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend>Lokasi</legend>
        <label>
          Wilayah yang ditampilkan (opsional)
          <input
            name="publicLocation"
            defaultValue={p.publicLocation || ""}
            maxLength={80}
            placeholder="Kecamatan atau area umum"
          />
        </label>
        <label>
          Radius Quest default
          <select name="searchRadiusKm" defaultValue={p.searchRadiusKm}>
            {RADII.map((n) => (
              <option key={n} value={n}>
                {n} km
              </option>
            ))}
          </select>
        </label>
        <div className="toolbar">
          <button type="button" className="btn secondary" onClick={location}>
            <MapPin size={16} aria-hidden="true" />
            Izinkan lokasi perkiraan
          </button>
          <button type="button" className="btn ghost" onClick={clear}>
            Hapus lokasi privat
          </button>
        </div>
        <p className="helper">
          Mengizinkan lokasi hanya menyimpan koordinat perkiraan untuk
          menghitung jarak Quest.
        </p>
      </fieldset>

      {notice && (
        <div className="formsuccess" role="status" aria-live="polite">
          {notice}
        </div>
      )}
      <button className="btn" disabled={busy} aria-busy={busy}>
        {busy && <span className="btn-spinner" aria-hidden="true" />}
        {busy ? "Menyimpan…" : "Simpan profil"}
      </button>
    </form>
  );
}
