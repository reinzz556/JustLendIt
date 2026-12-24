import { AlertTriangle, Ban, Check } from "lucide-react";

type Step = { label: string; note?: string };

function transactionSteps(handoverCount: number): Step[] {
  return [
    { label: "Quest diterima", note: "Pemilik barang menerima tawaran." },
    { label: "Serah terima dua pihak", note: `Konfirmasi ${handoverCount}/2.` },
    {
      label: "Barang dipinjam",
      note: "Penyerahan sudah dikonfirmasi kedua pihak.",
    },
    {
      label: "Pengembalian diajukan",
      note: "Peminjam mengabarkan barang siap kembali.",
    },
    {
      label: "Transaksi selesai",
      note: "Pemilik mengonfirmasi barang kembali.",
    },
  ];
}

function questSteps(): Step[] {
  return [
    { label: "Quest dibuat", note: "Terbuka untuk tetangga di sekitar." },
    { label: "Tawaran barang", note: "Pemilik barang mengambil Quest." },
    { label: "Serah terima", note: "Dua pihak mengonfirmasi serah terima." },
    { label: "Barang dipinjam", note: "Transaksi sedang berjalan." },
    {
      label: "Pengembalian",
      note: "Peminjam mengajukan, pemilik mengonfirmasi.",
    },
    { label: "Quest selesai", note: "Kedua pihak menyelesaikan transaksi." },
  ];
}

function transactionState(
  status: string,
  events: { eventType: string }[],
  handoverCount: number,
): {
  steps: Step[];
  current: number;
  alert?: { text: string; tone: "coral" | "cancelled" };
} {
  const steps = transactionSteps(handoverCount);
  if (status === "COMPLETED") return { steps, current: steps.length };
  if (status === "RETURN_REQUESTED") return { steps, current: 3 };
  if (status === "BORROWED") return { steps, current: 2 };
  if (status === "DISPUTED") {
    const current = events.some((e) => e.eventType === "REQUEST_RETURN")
      ? 3
      : handoverCount >= 2
        ? 2
        : 1;
    return {
      steps,
      current,
      alert: {
        text: "Transaksi sedang dalam permasalahan. Tim komunitas akan meninjau laporan ini.",
        tone: "coral",
      },
    };
  }
  if (status === "CANCELLED") {
    return {
      steps,
      current: 0,
      alert: {
        text: "Transaksi dibatalkan sebelum selesai.",
        tone: "cancelled",
      },
    };
  }
  return { steps, current: 1 };
}

function questState(status: string): {
  steps: Step[];
  current: number;
  alert?: { text: string; tone: "coral" | "cancelled" };
} {
  const steps = questSteps();
  if (status === "COMPLETED") return { steps, current: steps.length };
  if (status === "RETURN_REQUESTED" || status === "RETURN_PENDING")
    return { steps, current: 4 };
  if (status === "BORROWED" || status === "IN_PROGRESS")
    return { steps, current: 3 };
  if (status === "ACCEPTED" || status === "MEETING_SCHEDULED")
    return { steps, current: 2 };
  if (status === "CLAIMED" || status === "AWAITING_APPROVAL")
    return { steps, current: 1 };
  if (status === "DISPUTED") {
    return {
      steps,
      current: 3,
      alert: {
        text: "Quest terkait sedang dalam permasalahan.",
        tone: "coral",
      },
    };
  }
  if (status === "CANCELLED") {
    return {
      steps,
      current: 0,
      alert: { text: "Quest dibatalkan.", tone: "cancelled" },
    };
  }
  if (status === "REJECTED") {
    return {
      steps,
      current: 0,
      alert: { text: "Tawaran barang ditolak.", tone: "cancelled" },
    };
  }
  if (status === "EXPIRED") {
    return {
      steps,
      current: 0,
      alert: { text: "Quest kedaluwarsa.", tone: "cancelled" },
    };
  }
  return { steps, current: 0 };
}

export default function StatusTimeline({
  status,
  kind = "transaction",
  events = [],
  handoverCount = 0,
}: {
  status: string;
  kind?: "transaction" | "quest";
  events?: { eventType: string }[];
  handoverCount?: number;
}) {
  const { steps, current, alert } =
    kind === "quest"
      ? questState(status)
      : transactionState(status, events, handoverCount);

  return (
    <div>
      <ol className="timeline">
        {steps.map((step, index) => {
          const state =
            index < current ? "done" : index === current ? "current" : "todo";
          return (
            <li key={step.label} className="timeline-step" data-state={state}>
              <span className="timeline-dot" aria-hidden="true">
                {state === "done" ? <Check size={15} /> : index + 1}
              </span>
              <div>
                <div className="timeline-label">
                  {step.label}
                  {state === "done" && (
                    <span className="sr-only"> (selesai)</span>
                  )}
                  {state === "current" && (
                    <span className="sr-only"> (tahap saat ini)</span>
                  )}
                </div>
                {step.note && <div className="timeline-note">{step.note}</div>}
              </div>
            </li>
          );
        })}
      </ol>
      {alert && (
        <div
          className={`timeline-alert${alert.tone === "cancelled" ? " cancelled" : ""}`}
        >
          {alert.tone === "coral" ? (
            <AlertTriangle size={16} aria-hidden="true" />
          ) : (
            <Ban size={16} aria-hidden="true" />
          )}
          <span>{alert.text}</span>
        </div>
      )}
    </div>
  );
}
