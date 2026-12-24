"use client";

import { useState } from "react";
import { LocateFixed, Save, Trash2 } from "lucide-react";
import MapLinks from "@/components/MapLinks";

export type LocationInitial = {
  latitude: number | null;
  longitude: number | null;
  publicLocation: string | null;
  addressLine: string | null;
  village: string | null;
  district: string | null;
  city: string | null;
  province: string | null;
  postalCode: string | null;
};

type FormState = {
  addressLine: string;
  village: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
  publicLocation: string;
};

const EMPTY_FORM: FormState = {
  addressLine: "",
  village: "",
  district: "",
  city: "",
  province: "",
  postalCode: "",
  publicLocation: "",
};

function toForm(data: LocationInitial): FormState {
  return {
    addressLine: data.addressLine ?? "",
    village: data.village ?? "",
    district: data.district ?? "",
    city: data.city ?? "",
    province: data.province ?? "",
    postalCode: data.postalCode ?? "",
    publicLocation: data.publicLocation ?? "",
  };
}

export default function LocationCard({
  initial,
}: {
  initial: LocationInitial;
}) {
  const [data, setData] = useState<LocationInitial>(initial);
  const [form, setForm] = useState<FormState>(() => toForm(initial));
  const [busy, setBusy] = useState<"" | "save" | "gps" | "clear">("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const hasCoords = data.latitude != null && data.longitude != null;
  const summary = [
    data.addressLine,
    data.village,
    data.district,
    data.city,
    data.province,
    data.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  function field(key: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function patchProfile(body: Record<string, unknown>) {
    const r = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error(j?.error || "Gagal menyimpan.");
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    const postal = form.postalCode.trim();
    if (postal && !/^[0-9]{5}$/.test(postal)) {
      setError("Kode pos harus 5 digit angka.");
      return;
    }
    setBusy("save");
    const payload = {
      addressLine: form.addressLine.trim() || null,
      village: form.village.trim() || null,
      district: form.district.trim() || null,
      city: form.city.trim() || null,
      province: form.province.trim() || null,
      postalCode: postal || null,
      publicLocation: form.publicLocation.trim() || null,
    };
    try {
      await patchProfile(payload);
      setData((d) => ({ ...d, ...payload }));
      setNotice("Alamat dan wilayah berhasil disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Alamat gagal disimpan.");
    } finally {
      setBusy("");
    }
  }

  function detect() {
    if (!("geolocation" in navigator)) {
      setError("Browser ini tidak mendukung lokasi.");
      return;
    }
    setError("");
    setNotice("");
    setBusy("gps");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const latitude = Number(pos.coords.latitude.toFixed(6));
        const longitude = Number(pos.coords.longitude.toFixed(6));
        try {
          await patchProfile({ latitude, longitude });
          setData((d) => ({ ...d, latitude, longitude }));
          setNotice("Koordinat lokasi dari perangkat berhasil diperbarui.");
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Lokasi gagal disimpan.",
          );
        } finally {
          setBusy("");
        }
      },
      () => {
        setBusy("");
        setError(
          "Izin lokasi tidak diberikan atau lokasi tidak tersedia. Pastikan GPS dan izin browser aktif.",
        );
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 0 },
    );
  }

  async function clear() {
    if (
      !window.confirm(
        "Hapus koordinat, alamat rinci, dan wilayah yang ditampilkan?",
      )
    )
      return;
    setError("");
    setNotice("");
    setBusy("clear");
    try {
      const r = await fetch("/api/profile", { method: "DELETE" });
      const j = await r.json().catch(() => null);
      if (!r.ok) throw new Error(j?.error || "Lokasi gagal dihapus.");
      setData({
        latitude: null,
        longitude: null,
        publicLocation: null,
        addressLine: null,
        village: null,
        district: null,
        city: null,
        province: null,
        postalCode: null,
      });
      setForm(EMPTY_FORM);
      setNotice("Data lokasi privat berhasil dihapus.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lokasi gagal dihapus.");
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="card location-card" aria-labelledby="location-title">
      <div className="page-head">
        <div>
          <span className="eyebrow">Lokasi &amp; alamat</span>
          <h2 id="location-title">Hasil lacakan lokasi</h2>
          <p className="sub">
            Cek kembali lokasi yang tersimpan. Kalau ada yang belum tepat,
            perbaiki detailnya lalu simpan.
          </p>
        </div>
        <button
          type="button"
          className="btn secondary"
          onClick={detect}
          disabled={!!busy}
        >
          <LocateFixed size={16} aria-hidden="true" />
          {busy === "gps"
            ? "Melacak lokasi…"
            : "Perbarui dari lokasi perangkat"}
        </button>
      </div>

      <div className="location-summary">
        <div>
          <span className="location-label">Koordinat perkiraan (privat)</span>
          <span className="mono">
            {hasCoords
              ? `${data.latitude!.toFixed(6)}, ${data.longitude!.toFixed(6)}`
              : "Belum tersimpan"}
          </span>
          {hasCoords && (
            <MapLinks
              latitude={data.latitude!}
              longitude={data.longitude!}
              label="lokasi tersimpan"
            />
          )}
        </div>
        <div>
          <span className="location-label">Alamat rinci (privat)</span>
          <span>{summary || "Belum diisi"}</span>
        </div>
        <div>
          <span className="location-label">Wilayah publik</span>
          <span>{data.publicLocation || "Belum diisi"}</span>
        </div>
      </div>

      <form className="authform" onSubmit={save}>
        <fieldset className="form-section">
          <legend>Detail alamat</legend>
          <div className="form-grid">
            <label>
              Nama jalan &amp; nomor rumah
              <input
                name="addressLine"
                maxLength={160}
                autoComplete="street-address"
                placeholder="Contoh: Jl. Melati No. 12"
                value={form.addressLine}
                onChange={(e) => field("addressLine", e.target.value)}
              />
            </label>
            <label>
              Kelurahan / desa
              <input
                name="village"
                maxLength={100}
                autoComplete="address-level4"
                value={form.village}
                onChange={(e) => field("village", e.target.value)}
              />
            </label>
            <label>
              Kecamatan
              <input
                name="district"
                maxLength={100}
                autoComplete="address-level3"
                value={form.district}
                onChange={(e) => field("district", e.target.value)}
              />
            </label>
            <label>
              Kota / kabupaten
              <input
                name="city"
                maxLength={100}
                autoComplete="address-level2"
                value={form.city}
                onChange={(e) => field("city", e.target.value)}
              />
            </label>
            <label>
              Provinsi
              <input
                name="province"
                maxLength={100}
                autoComplete="address-level1"
                value={form.province}
                onChange={(e) => field("province", e.target.value)}
              />
            </label>
            <label>
              Kode pos
              <input
                name="postalCode"
                inputMode="numeric"
                pattern="[0-9]{5}"
                maxLength={5}
                autoComplete="postal-code"
                value={form.postalCode}
                onChange={(e) =>
                  field(
                    "postalCode",
                    e.target.value.replace(/[^0-9]/g, "").slice(0, 5),
                  )
                }
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>Wilayah publik</legend>
          <label>
            Wilayah yang ditampilkan di profil publik (opsional)
            <input
              name="publicLocation"
              maxLength={80}
              placeholder="Kecamatan atau area umum"
              value={form.publicLocation}
              onChange={(e) => field("publicLocation", e.target.value)}
            />
          </label>
          <p className="helper">
            Nama jalan, nomor rumah, kode pos, dan koordinat bersifat privat dan
            tidak ditampilkan ke pengguna lain. Profil publik hanya menampilkan
            wilayah publik di atas.
          </p>
        </fieldset>

        {error && (
          <div className="formerror" role="alert" aria-live="assertive">
            {error}
          </div>
        )}
        {notice && (
          <div className="formsuccess" role="status" aria-live="polite">
            {notice}
          </div>
        )}

        <div className="toolbar">
          <button className="btn" disabled={!!busy} aria-busy={busy === "save"}>
            {busy === "save" ? (
              <span className="btn-spinner" aria-hidden="true" />
            ) : (
              <Save size={16} aria-hidden="true" />
            )}
            {busy === "save" ? "Menyimpan…" : "Simpan alamat"}
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={clear}
            disabled={!!busy}
          >
            <Trash2 size={16} aria-hidden="true" />
            {busy === "clear" ? "Menghapus…" : "Hapus lokasi privat"}
          </button>
        </div>
      </form>
    </section>
  );
}
