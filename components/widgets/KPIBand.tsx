"use client";
import type { ColMeta } from "@/lib/schema";

interface Props { rows: Record<string, string>[]; schema: ColMeta[]; }

function Pill({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 999,
      background: `color-mix(in oklch, ${color} 15%, transparent)`,
      border: `1px solid color-mix(in oklch, ${color} 30%, transparent)`,
      color, fontSize: 11, fontWeight: 600,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: color, boxShadow: `0 0 5px ${color}` }} />
      {label}
    </span>
  );
}

function KPICard({ value, label, color, sub }: { value: string | number; label: string; color: string; sub?: string }) {
  return (
    <div style={{
      background: "linear-gradient(180deg, var(--surface) 0%, var(--bg-2) 100%)",
      border: "1px solid var(--border)",
      borderRadius: 12,
      padding: "20px 24px",
      boxShadow: "inset 0 1px 0 color-mix(in oklch, white 5%, transparent)",
    }}>
      <div style={{
        fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em",
        fontFamily: "\"Geist Mono\", monospace",
        color,
      }}>{value}</div>
      <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--text-mute)", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

export default function KPIBand({ rows, schema }: Props) {
  const numCol = schema.find((c) => c.type === "numeric");
  const boolCol = schema.find((c) => c.type === "boolean");
  const catCol = schema.find((c) => c.type === "category");
  const emailCol = schema.find((c) => c.type === "email");

  const total = rows.length;

  const avgNum = numCol
    ? (rows.reduce((s, r) => s + (parseFloat(r[numCol.key]) || 0), 0) / (total || 1)).toFixed(1)
    : null;

  const boolCount = boolCol
    ? rows.filter((r) => !["회신함", "true", "yes", "1"].includes(r[boolCol.key]?.toLowerCase())).length
    : null;

  const catUniq = catCol ? new Set(rows.map((r) => r[catCol.key])).size : null;
  const emailDomains = emailCol
    ? new Set(rows.map((r) => { const m = r[emailCol.key].match(/@([\w.-]+)/); return m?.[1] ?? ""; }).filter(Boolean)).size
    : null;

  // Hero diagnostic
  const unreplied = boolCount ?? 0;
  const heroStatus = unreplied === 0 ? "var(--accent)" : unreplied < 3 ? "var(--accent-4)" : "var(--accent-2)";
  const heroLabel = unreplied === 0 ? "모두 처리됨" : `${unreplied}건 미처리`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, var(--surface) 0%, var(--bg-2) 100%)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        padding: "28px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 16,
        boxShadow: "inset 0 1px 0 color-mix(in oklch, white 6%, transparent)",
      }}>
        <div>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-mute)", marginBottom: 8 }}>
            받은편지함 진단
          </div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>총 {total}개 메일 분석</div>
          <div style={{ color: "var(--text-dim)", marginTop: 6, fontSize: 13 }}>
            {numCol && `평균 ${numCol.key} ${avgNum}점`}
            {numCol && emailDomains && " · "}
            {emailDomains && `${emailDomains}개 도메인`}
          </div>
        </div>
        <Pill label={heroLabel} color={heroStatus} />
      </div>

      {/* KPI 4 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
        <KPICard value={total} label="총 메일 수" color="var(--accent-3)" />
        {avgNum && <KPICard value={avgNum} label={`평균 ${numCol!.key}`} color="var(--accent-4)" />}
        {boolCount !== null && (
          <KPICard
            value={boolCount}
            label={`미처리 (${boolCol!.key})`}
            color={boolCount > 0 ? "var(--accent-2)" : "var(--accent)"}
          />
        )}
        {(catUniq ?? emailDomains) !== null && (
          <KPICard
            value={catUniq ?? emailDomains!}
            label={catUniq ? `${catCol!.key} 유형 수` : `발신 도메인 수`}
            color="var(--accent)"
          />
        )}
      </div>
    </div>
  );
}
