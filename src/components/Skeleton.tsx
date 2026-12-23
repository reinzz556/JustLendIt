export default function Skeleton({
  variant = "line",
  count = 1,
}: {
  variant?: "line" | "card";
  count?: number;
}) {
  if (variant === "card") {
    return (
      <div className="quest-grid" aria-hidden="true">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden="true" style={{ display: "grid", gap: 8 }}>
      <div className="skeleton skeleton-title" />
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton skeleton-line" />
      ))}
    </div>
  );
}
