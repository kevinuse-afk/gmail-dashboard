"use client";

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function HeatMap({ dates }: { dates: Date[] }) {
  // [day][hour] count
  const grid: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  dates.forEach((d) => { grid[d.getDay()][d.getHours()]++; });
  const max = Math.max(...grid.flat(), 1);

  return (
    <div style={{ overflowX: "auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: `28px repeat(24, 20px)`, gap: 2, fontSize: 10, minWidth: 560 }}>
        <div />
        {HOURS.map((h) => (
          <div key={h} style={{ color: "var(--text-mute)", textAlign: "center" }}>
            {h % 6 === 0 ? h : ""}
          </div>
        ))}
        {DAYS.map((day, di) => (
          <>
            <div key={`d${di}`} style={{ color: "var(--text-dim)", display: "flex", alignItems: "center" }}>{day}</div>
            {HOURS.map((h) => {
              const v = grid[di][h];
              const intensity = v / max;
              return (
                <div
                  key={`${di}-${h}`}
                  title={`${day} ${h}시: ${v}건`}
                  style={{
                    aspectRatio: "1",
                    borderRadius: 3,
                    background: intensity > 0
                      ? `color-mix(in oklch, var(--accent) ${Math.round(intensity * 90 + 10)}%, var(--surface))`
                      : "var(--surface)",
                    transition: "transform 0.15s",
                    cursor: v > 0 ? "default" : "default",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.4)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                />
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
