"use client";

import { useState } from "react";

export default function DisputeAction({
  id,
  borrowedPhase,
}: {
  id: string;
  borrowedPhase: boolean;
}) {
  const [busy, setBusy] = useState(false);

  async function resolve(action: "CONTINUE" | "FORCE_RETURN") {
    const label =
      action === "CONTINUE"
        ? "Izinkan transaksi lanjut"
        : borrowedPhase
          ? "Paksa peminjam mengembalikan barang"
          : "Batalkan transaksi";
    const reason = prompt(`Alasan untuk "${label}" (min. 5 karakter):`);
    if (reason === null) return;
    if (reason.trim().length < 5) {
      alert("Alasan minimal 5 karakter.");
      return;
    }
    if (!confirm(`${label}? Keputusan ini dicatat di log audit.`)) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/admin/disputes/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, reason }),
      });
      const j = await r.json();
      if (!r.ok)
        throw new Error(j.error || "Keputusan permasalahan gagal disimpan.");
      location.reload();
    } catch (e) {
      alert(
        e instanceof Error
          ? e.message
          : "Keputusan permasalahan gagal disimpan.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="toolbar">
      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={() => resolve("CONTINUE")}
      >
        {busy ? "Memproses…" : "Izinkan lanjut"}
      </button>
      <button
        type="button"
        className="btn coral"
        disabled={busy}
        onClick={() => resolve("FORCE_RETURN")}
      >
        {busy
          ? "Memproses…"
          : borrowedPhase
            ? "Paksa kembalikan"
            : "Batalkan transaksi"}
      </button>
    </div>
  );
}
