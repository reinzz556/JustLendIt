"use client";

import { useState } from "react";
import { Archive, EyeOff, RotateCcw } from "lucide-react";

export default function ItemActions({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const [msg, setM] = useState("");
  const [busy, setB] = useState(false);

  async function setStatus(next: string) {
    setB(true);
    try {
      const r = await fetch(`/api/items/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      location.reload();
    } catch (e) {
      setM(e instanceof Error ? e.message : "Gagal memperbarui barang.");
    } finally {
      setB(false);
    }
  }

  return (
    <div className="action-panel">
      <h2>Kelola ketersediaan</h2>
      <p className="small">
        Perbarui status barang supaya tetangga tahu apakah barang bisa dipinjam.
      </p>
      <div className="stack" style={{ gap: 10 }}>
        {status === "AVAILABLE" ? (
          <button
            type="button"
            className="btn secondary block"
            disabled={busy}
            onClick={() => setStatus("UNAVAILABLE")}
          >
            <EyeOff size={16} aria-hidden="true" />
            Tandai tidak tersedia
          </button>
        ) : status === "UNAVAILABLE" ? (
          <button
            type="button"
            className="btn secondary block"
            disabled={busy}
            onClick={() => setStatus("AVAILABLE")}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Aktifkan kembali
          </button>
        ) : null}
      </div>
      {status !== "ARCHIVED" && (
        <button
          type="button"
          className="btn coral block"
          disabled={busy}
          onClick={() => {
            if (
              confirm(
                "Arsipkan barang ini? Barang tidak akan tampil lagi di daftar barangmu.",
              )
            )
              setStatus("ARCHIVED");
          }}
        >
          <Archive size={16} aria-hidden="true" />
          Arsipkan barang
        </button>
      )}
      {msg && (
        <p className="formerror" role="alert" aria-live="assertive">
          {msg}
        </p>
      )}
    </div>
  );
}
