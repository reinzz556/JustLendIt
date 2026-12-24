"use client";

import { useState } from "react";
import { CATEGORIES } from "@/components/CategoryChip";

const RADII = [1, 3, 5, 10, 15, 25];

export function QuestForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const d = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/quests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...d, radiusKm: Number(d.radiusKm) }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      location.href = `/quests/${j.quest.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Quest gagal dibuat.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="authform" onSubmit={submit}>
      <fieldset className="form-section">
        <legend>Barang</legend>
        <label>
          Judul Quest
          <input
            name="title"
            required
            minLength={3}
            maxLength={120}
            placeholder="Butuh bor listrik untuk rak buku"
          />
        </label>
        <div className="form-grid">
          <label>
            Barang yang dicari
            <input name="itemName" required />
          </label>
          <label>
            Kategori
            <select name="category">
              {CATEGORIES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Deskripsi
          <textarea
            name="description"
            required
            minLength={10}
            maxLength={2000}
            rows={4}
          />
        </label>
        <label>
          Alasan meminjam
          <textarea
            name="reason"
            required
            minLength={3}
            maxLength={500}
            rows={2}
          />
        </label>
      </fieldset>

      <fieldset className="form-section">
        <legend>Waktu</legend>
        <div className="form-grid">
          <label>
            Mulai pinjam
            <input name="startDate" type="date" required />
          </label>
          <label>
            Target pengembalian
            <input name="returnDate" type="date" required />
          </label>
        </div>
        <p className="helper">
          Durasi maksimal 90 hari dan tanggal mulai tidak boleh di masa lalu.
        </p>
      </fieldset>

      <fieldset className="form-section">
        <legend>Lokasi</legend>
        <label>
          Radius pencarian
          <select name="radiusKm" defaultValue="5">
            {RADII.map((n) => (
              <option key={n} value={n}>
                {n} km
              </option>
            ))}
          </select>
        </label>
        <p className="helper">
          Quest dibagikan berdasarkan lokasi perkiraan di profilmu. Lokasi
          privat tidak dikirim ke pengguna lain.
        </p>
      </fieldset>

      {error && (
        <div className="formerror" role="alert" aria-live="assertive">
          {error}
        </div>
      )}
      <button className="btn" disabled={busy} aria-busy={busy}>
        {busy && <span className="btn-spinner" aria-hidden="true" />}
        {busy ? "Membuat…" : "Terbitkan Quest"}
      </button>
    </form>
  );
}

export function ItemForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form));
    try {
      const r = await fetch("/api/items", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...d,
          radiusKm: Number(d.radiusKm),
          minDays: Number(d.minDays),
          maxDays: Number(d.maxDays),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      const files = (form.elements.namedItem("files") as HTMLInputElement)
        .files;
      if (files?.length) {
        const fd = new FormData();
        fd.set("itemId", j.item.id);
        for (const f of Array.from(files)) fd.append("files", f);
        const up = await fetch("/api/items/images", {
          method: "POST",
          body: fd,
        });
        const uj = await up.json();
        if (!up.ok) throw new Error(uj.error);
      }
      location.href = "/items";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Barang gagal dibuat.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="authform" onSubmit={submit}>
      <fieldset className="form-section">
        <legend>Barang</legend>
        <div className="form-grid">
          <label>
            Nama barang
            <input name="name" required minLength={2} />
          </label>
          <label>
            Kategori
            <select name="category">
              {CATEGORIES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Deskripsi
          <textarea name="description" required minLength={10} rows={4} />
        </label>
        <div className="form-grid">
          <label>
            Kondisi barang
            <input
              name="condition"
              required
              placeholder="Contoh: baik, ada gores kecil"
            />
          </label>
          <label>
            Aturan peminjaman
            <textarea name="terms" rows={2} />
          </label>
        </div>
        <label>
          Foto (maksimal 4, 5 MB/foto)
          <input
            type="file"
            name="files"
            accept="image/jpeg,image/png,image/webp"
            multiple
          />
          <span className="helper">
            Format JPEG, PNG, atau WebP. Foto diubah otomatis ke WebP.
          </span>
        </label>
      </fieldset>

      <fieldset className="form-section">
        <legend>Waktu</legend>
        <div className="form-grid">
          <label>
            Durasi minimum (hari)
            <input
              name="minDays"
              type="number"
              min="1"
              max="90"
              defaultValue="1"
            />
          </label>
          <label>
            Durasi maksimum (hari)
            <input
              name="maxDays"
              type="number"
              min="1"
              max="90"
              defaultValue="14"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend>Lokasi</legend>
        <label>
          Radius berbagi (km)
          <select name="radiusKm">
            {RADII.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <p className="helper">
          Barang memakai lokasi perkiraan di profilmu. Koordinat privat tidak
          ditampilkan ke publik.
        </p>
      </fieldset>

      {error && (
        <div className="formerror" role="alert" aria-live="assertive">
          {error}
        </div>
      )}
      <button className="btn" disabled={busy} aria-busy={busy}>
        {busy && <span className="btn-spinner" aria-hidden="true" />}
        {busy ? "Menyimpan…" : "Simpan barang"}
      </button>
    </form>
  );
}
