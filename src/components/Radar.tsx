export type RadarPin = {
  label: string;
  top: number;
  left: number;
  tone?: "cyan" | "coral" | "lime";
};

export default function Radar({
  variant = "decor",
  pins = [],
}: {
  variant?: "hero" | "decor";
  pins?: RadarPin[];
}) {
  return (
    <div
      className={`radar${variant === "decor" ? " radar-decor" : ""}`}
      aria-hidden="true"
    >
      <div className="radar-scene">
        <span className="radar-shadow" />
        <div className="radar-dish">
          <span className="radar-orbit" />
          <span className="radar-rim radar-rim-2" />
          <span className="radar-rim" />
          <div className="radar-face">
            <svg viewBox="0 0 400 400" focusable="false">
              <circle className="radar-ring" cx="200" cy="200" r="190" />
              <circle className="radar-ring" cx="200" cy="200" r="144" />
              <circle className="radar-ring" cx="200" cy="200" r="96" />
              <circle className="radar-ring" cx="200" cy="200" r="48" />
              <line className="radar-axis" x1="200" y1="10" x2="200" y2="390" />
              <line className="radar-axis" x1="10" y1="200" x2="390" y2="200" />
              <line className="radar-axis" x1="65" y1="65" x2="335" y2="335" />
              <line className="radar-axis" x1="335" y1="65" x2="65" y2="335" />
              <g className="radar-sweep">
                <path
                  d="M200 200 L200 10 A190 190 0 0 1 335 52 Z"
                  fill="var(--cyan)"
                  opacity="0.13"
                />
                <line
                  x1="200"
                  y1="200"
                  x2="200"
                  y2="10"
                  stroke="var(--lime)"
                  strokeWidth="2"
                />
              </g>
              <circle cx="200" cy="200" r="4" fill="var(--lime)" />
            </svg>
            {pins.map((pin) => (
              <span
                key={pin.label}
                className={`radar-pin${pin.tone ? ` ${pin.tone}` : ""}`}
                style={{ top: `${pin.top}%`, left: `${pin.left}%` }}
              >
                <span className="radar-pin-dot" />
                <span className="radar-pin-label">{pin.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
