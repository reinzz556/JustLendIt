export default function ScoreMeter({
  label,
  value,
  sample,
  note,
}: {
  label: string;
  value?: number | null;
  sample?: number;
  note?: string;
}) {
  const hasData =
    typeof value === "number" && Number.isFinite(value) && (sample ?? 0) > 0;
  if (!hasData) {
    return (
      <div className="meter meter-empty">
        <div className="meter-head">
          <span className="label">{label}</span>
          <span className="meter-value">Data belum cukup</span>
        </div>
        <div className="meter-track" aria-hidden="true" />
        <span className="meter-note">
          {note || "Belum ada transaksi dinilai."}
        </span>
      </div>
    );
  }
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="meter">
      <div className="meter-head">
        <span className="label">{label}</span>
        <span className="value mono">
          {clamped}
          <span> / 100</span>
        </span>
      </div>
      <div
        className="meter-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
      >
        <div className="meter-fill" style={{ width: `${clamped}%` }} />
      </div>
      <span className="meter-note">
        {note || `${sample} transaksi dinilai`}
      </span>
    </div>
  );
}
