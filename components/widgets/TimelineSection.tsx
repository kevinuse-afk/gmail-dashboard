"use client";
import Sparkline from "@/components/charts/Sparkline";
import HeatMap from "@/components/charts/HeatMap";
import type { ColMeta } from "@/lib/schema";

interface Props { rows: Record<string, string>[]; schema: ColMeta[]; }

export default function TimelineSection({ rows, schema }: Props) {
  const dtCol = schema.find((c) => c.type === "datetime");
  if (!dtCol) return null;

  const dates = rows
    .map((r) => new Date(r[dtCol.key]))
    .filter((d) => !isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());

  if (dates.length === 0) return <div style={{ color: "var(--text-mute)" }}>날짜 파싱 불가</div>;

  // Daily sparkline
  const dayCounts: Record<string, number> = {};
  dates.forEach((d) => {
    const k = d.toISOString().slice(0, 10);
    dayCounts[k] = (dayCounts[k] || 0) + 1;
  });
  const sparkPoints = Object.entries(dayCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, value]) => ({ label, value }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 8 }}>일별 수신량</div>
        <Sparkline points={sparkPoints} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 8 }}>요일×시간 히트맵</div>
        <HeatMap dates={dates} />
      </div>
    </div>
  );
}
