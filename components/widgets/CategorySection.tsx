"use client";
import DonutChart from "@/components/charts/DonutChart";
import type { ColMeta } from "@/lib/schema";

const PALETTE = ["var(--accent)", "var(--accent-2)", "var(--accent-3)", "var(--accent-4)",
  "oklch(70% 0.15 300)", "oklch(75% 0.12 200)"];

interface Props { rows: Record<string, string>[]; schema: ColMeta[]; }

export default function CategorySection({ rows, schema }: Props) {
  const catCols = schema.filter((c) => c.type === "category");
  if (catCols.length === 0) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {catCols.map((col) => {
        const counts: Record<string, number> = {};
        rows.forEach((r) => { const v = r[col.key] || "기타"; counts[v] = (counts[v] || 0) + 1; });
        const slices = Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .map(([label, value], i) => ({ label, value, color: PALETTE[i % PALETTE.length] }));

        return (
          <div key={col.key}>
            <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 12, fontWeight: 600 }}>
              {col.key}
            </div>
            <DonutChart slices={slices} />
          </div>
        );
      })}
    </div>
  );
}
