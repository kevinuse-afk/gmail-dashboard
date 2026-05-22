"use client";
import type { ColMeta } from "@/lib/schema";

interface Props { rows: Record<string, string>[]; schema: ColMeta[]; }

function Bar({ label, count, max, color }: { label: string; count: number; max: number; color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 12, color: "var(--text-dim)", marginBottom: 3,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{label}</div>
        <div style={{ background: "var(--surface-2)", borderRadius: 4, height: 4, overflow: "hidden" }}>
          <div style={{
            width: `${(count / max) * 100}%`, height: "100%",
            background: color, borderRadius: 4,
            transition: "width 0.4s ease",
          }} />
        </div>
      </div>
      <div style={{ fontSize: 12, fontFamily: "monospace", color: "var(--text)", minWidth: 24, textAlign: "right" }}>
        {count}
      </div>
    </div>
  );
}

export default function SenderSection({ rows, schema }: Props) {
  const emailCol = schema.find((c) => c.type === "email");
  if (!emailCol) return null;

  const senderCounts: Record<string, number> = {};
  const domainCounts: Record<string, number> = {};

  rows.forEach((r) => {
    const raw = r[emailCol.key] || "";
    const emailMatch = raw.match(/<([^>]+)>/) || raw.match(/([^\s@]+@[^\s@]+\.[^\s@]+)/);
    const email = emailMatch?.[1] ?? raw;
    const domain = email.split("@")[1] ?? "unknown";
    senderCounts[email] = (senderCounts[email] || 0) + 1;
    domainCounts[domain] = (domainCounts[domain] || 0) + 1;
  });

  const topSenders = Object.entries(senderCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const topDomains = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxS = topSenders[0]?.[1] || 1;
  const maxD = topDomains[0]?.[1] || 1;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
      <div>
        <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 12, fontWeight: 600 }}>
          Top 발신자
        </div>
        {topSenders.map(([label, count]) => (
          <Bar key={label} label={label} count={count} max={maxS} color="var(--accent-3)" />
        ))}
      </div>
      <div>
        <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 12, fontWeight: 600 }}>
          Top 도메인
        </div>
        {topDomains.map(([label, count]) => (
          <Bar key={label} label={label} count={count} max={maxD} color="var(--accent)" />
        ))}
      </div>
    </div>
  );
}
