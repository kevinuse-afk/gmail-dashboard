"use client";
import type { ColMeta } from "@/lib/schema";

interface Props { rows: Record<string, string>[]; schema: ColMeta[]; }

function statusColor(val: string) {
  const v = val.toLowerCase();
  if (["미회신", "false", "no", "0"].includes(v)) return "var(--accent-2)";
  return "var(--accent)";
}

export default function CardListSection({ rows, schema }: Props) {
  const ltCol = schema.find((c) => c.type === "longtext");
  const boolCol = schema.find((c) => c.type === "boolean");
  const urlCol = schema.find((c) => c.type === "url");
  const ftCol = schema.find((c) => c.type === "freetext");
  const numCol = schema.find((c) => c.type === "numeric");

  if (!ltCol && !ftCol) return null;

  const textCol = ltCol ?? ftCol!;
  const displayRows = rows.slice(0, 12);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {displayRows.map((row, i) => {
        const text = row[textCol.key] || "";
        const bool = boolCol ? row[boolCol.key] : null;
        const url = urlCol ? row[urlCol.key] : null;
        const score = numCol ? row[numCol.key] : null;

        return (
          <div key={i} style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            padding: "14px 16px",
            display: "flex",
            gap: 12,
            alignItems: "flex-start",
          }}>
            {score && (
              <div style={{
                minWidth: 32, height: 32,
                borderRadius: 8,
                background: `color-mix(in oklch, var(--accent-4) ${Math.min(parseInt(score) * 10, 90)}%, var(--surface))`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, fontFamily: "monospace",
                flexShrink: 0,
              }}>{score}</div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13, color: "var(--text)",
                overflow: "hidden", display: "-webkit-box",
                WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
              }}>{text}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
              {bool && (
                <span style={{
                  fontSize: 11, padding: "2px 8px", borderRadius: 999,
                  background: `color-mix(in oklch, ${statusColor(bool)} 15%, transparent)`,
                  color: statusColor(bool),
                  border: `1px solid color-mix(in oklch, ${statusColor(bool)} 30%, transparent)`,
                }}>{bool}</span>
              )}
              {url && (
                <a href={url} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 11, color: "var(--accent-3)", textDecoration: "none" }}>
                  열기 ↗
                </a>
              )}
            </div>
          </div>
        );
      })}
      {rows.length > 12 && (
        <div style={{ textAlign: "center", color: "var(--text-mute)", fontSize: 12, padding: "8px 0" }}>
          + {rows.length - 12}건 더 (전체 테이블에서 확인)
        </div>
      )}
    </div>
  );
}
