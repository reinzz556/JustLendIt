"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

export default function LocationShare({
  transactionId,
  initialLatitude,
  initialLongitude,
  initialAt,
}: {
  transactionId: string;
  initialLatitude: number | null;
  initialLongitude: number | null;
  initialAt: string | null;
}) {
  const [latitude, setLatitude] = useState(initialLatitude);
  const [longitude, setLongitude] = useState(initialLongitude);
  const [updatedAt, setUpdatedAt] = useState(initialAt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const hasLocation = latitude != null && longitude != null;

  function share() {
    if (!navigator.geolocation) {
      setError("Perangkat ini tidak menyediakan lokasi.");
      return;
    }
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await fetch(`/api/transactions/${transactionId}/location`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            }),
          });
          const j = await r.json();
          if (!r.ok) throw new Error(j.error || "Lokasi gagal disimpan.");
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
          setUpdatedAt(j.at ?? new Date().toISOString());
        } catch (e) {
          setError(e instanceof Error ? e.message : "Lokasi gagal disimpan.");
        } finally {
          setBusy(false);
        }
      },
      () => {
        setBusy(false);
        setError("Lokasi tidak dapat diambil. Pastikan izin lokasi aktif.");
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  return (
    <div className="dispute-loc">
      {hasLocation ? (
        <>
          <strong>
            {latitude.toFixed(5)}, {longitude.toFixed(5)}
          </strong>
          <span className="small">
            Terakhir dibagikan{" "}
            {updatedAt
              ? new Date(updatedAt).toLocaleString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "-"}
          </span>
          <a
            className="link"
            href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka lokasi saya di peta →
          </a>
        </>
      ) : (
        <span>Belum ada lokasi yang dibagikan.</span>
      )}
      <span className="small">
        Lokasi ini hanya dilihat pengelola saat meninjau sengketa dan tidak ditampilkan ke pengguna lain.
      </span>
      {error && (
        <p className="formerror" role="alert" aria-live="assertive">
          {error}
        </p>
      )}
      <button type="button" className="btn secondary" disabled={busy} onClick={share}>
        <MapPin size={15} aria-hidden="true" />
        {busy ? "Mengambil lokasi…" : hasLocation ? "Perbarui lokasi terakhir" : "Kirim lokasi terakhir"}
      </button>
    </div>
  );
}
