import Radar from "@/components/Radar";

export default function Loading() {
  return (
    <div className="state-page">
      <div className="state-card" role="status" aria-live="polite">
        <Radar variant="decor" />
        <span className="state-code">Memuat</span>
        <h1>Menyiapkan radar…</h1>
        <p className="sub">Sebentar, data lingkunganmu sedang dimuat.</p>
        <div
          className="skeleton skeleton-line"
          style={{ width: "100%" }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
