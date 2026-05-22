"use client";
import { useState, useMemo } from "react";
import type { ColMeta } from "@/lib/schema";

interface Props { rows: Record<string, string>[]; schema: ColMeta[]; headers: string[]; }

const STATUS_NEG = new Set(["미회신", "부정", "상"]);
const STATUS_POS = new Set(["회신함", "긍정", "하"]);

function CellContent({ val, type }: { val: string; type: string }) {
  if (type === "url") {
    return (
      <a href={val} target="_blank" rel="noopener noreferrer"
        style={{ color: "var(--accent-3)", textDecoration: "none", fontSize: 12 }}>
        열기 ↗
      </a>
    );
  }
  if (type === "boolean" || type === "category") {
    const color = STATUS_NEG.has(val) ? "var(--accent-2)" : STATUS_POS.has(val) ? "var(--accent)" : "var(--accent-3)";
    return (
      <span style={{
        display: "inline-flex", alignItems: "center", gap: 4,
        padding: "2px 8px", borderRadius: 999,
        background: `color-mix(in oklch, ${color} 15%, transparent)`,
        border: `1px solid color-mix(in oklch, ${color} 25%, transparent)`,
        color, fontSize: 11, fontWeight: 500, whiteSpace: "nowrap",
      }}>
        <span style={{ width: 4, height: 4, borderRadius: "50%", background: color }} />
        {val}
      </span>
    );
  }
  if (type === "numeric") {
    const n = parseFloat(val);
    const bold = !isNaN(n) && n >= 8;
    return <span style={{ fontFamily: "monospace", fontWeight: bold ? 700 : 400, color: bold ? "var(--accent-4)" : undefined }}>{val}</span>;
  }
  return <span style={{ color: "var(--text-dim)" }}>{val}</span>;
}

export default function TableSection({ rows, schema, headers }: Props) {
  const [search, setSearch] = useState("");
  const [filterCol, setFilterCol] = useState<string>("전체");
  const [filterVal, setFilterVal] = useState<string>("전체");

  const catCols = schema.filter((c) => c.type === "category" || c.type === "boolean");

  const catValues = useMemo(() => {
    if (filterCol === "전체") return [];
    return [...new Set(rows.map((r) => r[filterCol]))].filter(Boolean).sort();
  }, [filterCol, rows]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      const matchSearch = search === "" || Object.values(row).some((v) => v.toLowerCase().includes(search.toLowerCase()));
      const matchFilter = filterCol === "전체" || filterVal === "전체" || row[filterCol] === filterVal;
      return matchSearch && matchFilter;
    });
  }, [rows, search, filterCol, filterVal]);

  const inputStyle: React.CSSProperties = {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    color: "var(--text)",
    fontSize: 12,
    padding: "8px 12px",
    outline: "none",
    fontFamily: "inherit",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Controls */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input
          placeholder="🔍 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inputStyle, flex: 1, minWidth: 180 }}
        />
        {catCols.length > 0 && (
          <select value={filterCol} onChange={(e) => { setFilterCol(e.target.value); setFilterVal("전체"); }}
            style={inputStyle}>
            <option>전체</option>
            {catCols.map((c) => <option key={c.key}>{c.key}</option>)}
          </select>
        )}
        {filterCol !== "전체" && (
          <select value={filterVal} onChange={(e) => setFilterVal(e.target.value)} style={inputStyle}>
            <option>전체</option>
            {catValues.map((v) => <option key={v}>{v}</option>)}
          </select>
        )}
        <span style={{ fontSize: 12, color: "var(--text-mute)" }}>{filtered.length}건</span>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto", borderRadius: 10, border: "1px solid var(--border)" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12 }}>
          <thead>
            <tr style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
              {headers.map((h) => (
                <th key={h} style={{
                  padding: "10px 14px", textAlign: "left",
                  color: "var(--text-mute)", fontWeight: 600, whiteSpace: "nowrap",
                  fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em",
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-2)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                {headers.map((h) => {
                  const col = schema.find((c) => c.key === h);
                  return (
                    <td key={h} style={{
                      padding: "10px 14px",
                      maxWidth: col?.type === "longtext" ? 280 : col?.type === "email" ? 200 : undefined,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: col?.type === "longtext" ? "normal" : "nowrap",
                    }}>
                      <CellContent val={row[h] ?? ""} type={col?.type ?? "freetext"} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-mute)" }}>검색 결과 없음</div>
        )}
      </div>
    </div>
  );
}
