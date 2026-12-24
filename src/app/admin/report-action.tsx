"use client";

import { useState } from "react";

export default function ReportAction({ id }: { id: string }) {
  const [busy, setB] = useState(false);
  async function update(status: string) {
    const reason = prompt("Alasan tindakan (min. 5 karakter):");
    if (!reason) return;
    setB(true);
    try {
      const r = await fetch(`/api/admin/reports/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, reason }),
      });
      if (!r.ok) throw Error();
      location.reload();
    } catch {
      alert("Laporan gagal diperbarui.");
    } finally {
      setB(false);
    }
  }
  return (
    <div className="toolbar">
      <button
        type="button"
        className="btn secondary"
        disabled={busy}
        onClick={() => update("REVIEWING")}
      >
        Tinjau
      </button>
      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={() => update("RESOLVED")}
      >
        Selesai
      </button>
      <button
        type="button"
        className="btn coral"
        disabled={busy}
        onClick={() => update("DISMISSED")}
      >
        Tutup
      </button>
    </div>
  );
}
