"use client";

interface Slice { label: string; value: number; color: string; }

export default function DonutChart({ slices, size = 120 }: { slices: Slice[]; size?: number }) {
  const total = slices.reduce((s, sl) => s + sl.value, 0);
  if (total === 0) return <div style={{ color: "var(--text-mute)", fontSize: 12 }}>데이터 없음</div>;

  const r = 45;
  const cx = 60;
  const cy = 60;
  const stroke = 14;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const arcs = slices.map((sl) => {
    const pct = sl.value / total;
    const dash = pct * circumference;
    const arc = { ...sl, pct, dash, offset };
    offset += dash;
    return arc;
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <svg width={size} height={size} viewBox="0 0 120 120" style={{ flexShrink: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        {arcs.map((arc, i) => (
          <circle
            key={i}
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={arc.color}
            strokeWidth={stroke}
            strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
            strokeDashoffset={-arc.offset + circumference / 4}
            style={{ transition: "stroke-dasharray 0.4s ease" }}
          />
        ))}
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
          fill="var(--text)" fontSize={18} fontWeight={600} fontFamily="inherit">
          {total}
        </text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
        {arcs.map((arc, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%",
              background: arc.color, flexShrink: 0,
              boxShadow: `0 0 6px ${arc.color}`,
            }} />
            <span style={{ color: "var(--text-dim)" }}>{arc.label}</span>
            <span style={{ color: "var(--text)", fontFamily: "monospace", marginLeft: "auto" }}>
              {arc.value}
            </span>
            <span style={{ color: "var(--text-mute)", minWidth: 36 }}>
              {(arc.pct * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
