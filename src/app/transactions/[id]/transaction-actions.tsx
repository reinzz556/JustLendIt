"use client";

import { useState } from "react";
import { AlertTriangle, Check, RotateCcw } from "lucide-react";

export default function TransactionActions({
  id,
  role,
  status,
  events,
}: {
  id: string;
  role: string;
  status: string;
  events: { eventType: string; isMine: boolean; createdAt: Date }[];
}) {
  const [msg, setM] = useState("");
  const [busy, setB] = useState(false);

  async function send(event: string, description?: string) {
    setB(true);
    setM("");
    try {
      const r = await fetch(`/api/transactions/${id}/events`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event, description }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      location.reload();
    } catch (e) {
      setM(e instanceof Error ? e.message : "Gagal menyimpan.");
    } finally {
      setB(false);
    }
  }

  const confirmations = events.filter(
    (e) => e.eventType === "HANDOVER_CONFIRM",
  ).length;
  const mineConfirmed = events.some(
    (e) => e.eventType === "HANDOVER_CONFIRM" && e.isMine,
  );
  const handoverStage = ["ACCEPTED", "MEETING_SCHEDULED"].includes(status);
  const canRequestReturn = role === "PEMINJAM" && status === "BORROWED";
  const canConfirmReturn =
    role === "PEMINJAMKAN" && status === "RETURN_REQUESTED";
  const canDispute = !["COMPLETED", "DISPUTED", "CANCELLED"].includes(status);
  const hasPrimary = handoverStage || canRequestReturn || canConfirmReturn;

  function openDispute() {
    if (
      !confirm(
        "Buka permasalahan untuk transaksi ini? Tim komunitas akan meninjau laporanmu.",
      )
    )
      return;
    const description =
      prompt("Ceritakan kendalanya") ||
      "Perlu bantuan menyelesaikan transaksi.";
    send("OPEN_DISPUTE", description);
  }

  return (
    <>
      {hasPrimary && (
        <div className="action-panel">
          <h2>Aksi transaksi</h2>
          {handoverStage && (
            <>
              <p className="small">
                Konfirmasi penyerahan:{" "}
                <span className="mono">{confirmations}/2</span>. Kedua pihak
                perlu mengonfirmasi barang sudah diserahkan dan diterima.
              </p>
              {mineConfirmed ? (
                <p className="small">
                  Kamu sudah konfirmasi. Menunggu konfirmasi pihak lain.
                </p>
              ) : (
                <button
                  type="button"
                  className="btn block"
                  disabled={busy}
                  aria-busy={busy}
                  onClick={() => send("HANDOVER_CONFIRM")}
                >
                  {busy && <span className="btn-spinner" aria-hidden="true" />}
                  <Check size={16} aria-hidden="true" />
                  {busy
                    ? "Memproses…"
                    : "Konfirmasi barang diterima/diserahkan"}
                </button>
              )}
            </>
          )}
          {canRequestReturn && (
            <>
              <p className="small">
                Barang siap dikembalikan? Ajukan pengembalian supaya pemilik
                bisa mengonfirmasi.
              </p>
              <button
                type="button"
                className="btn block"
                disabled={busy}
                aria-busy={busy}
                onClick={() => send("REQUEST_RETURN")}
              >
                {busy && <span className="btn-spinner" aria-hidden="true" />}
                <RotateCcw size={16} aria-hidden="true" />
                {busy ? "Memproses…" : "Ajukan pengembalian"}
              </button>
            </>
          )}
          {canConfirmReturn && (
            <>
              <p className="small">
                Peminjam sudah mengajukan pengembalian. Konfirmasi setelah
                barang kamu terima kembali.
              </p>
              <button
                type="button"
                className="btn block"
                disabled={busy}
                aria-busy={busy}
                onClick={() => send("RETURN_CONFIRM")}
              >
                {busy && <span className="btn-spinner" aria-hidden="true" />}
                <Check size={16} aria-hidden="true" />
                {busy ? "Memproses…" : "Konfirmasi barang kembali"}
              </button>
            </>
          )}
        </div>
      )}

      {canDispute && (
        <div className="action-panel danger-zone">
          <h2>Ada kendala?</h2>
          <p className="small">
            Buka permasalahan jika barang tidak sesuai atau ada masalah lain.
            Transaksi akan ditahan untuk ditinjau.
          </p>
          <button
            type="button"
            className="btn coral block"
            disabled={busy}
            onClick={openDispute}
          >
            <AlertTriangle size={16} aria-hidden="true" />
            {busy ? "Memproses…" : "Minta bantuan / laporkan permasalahan"}
          </button>
        </div>
      )}

      {msg && (
        <p className="formerror" role="alert" aria-live="assertive">
          {msg}
        </p>
      )}
    </>
  );
}
