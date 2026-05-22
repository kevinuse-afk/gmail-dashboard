"use client";

import { useState, useEffect, useCallback } from "react";
import { signOut } from "next-auth/react";
import type { ColMeta } from "@/lib/schema";
import CollapsibleSection from "./CollapsibleSection";
import KPIBand from "./widgets/KPIBand";
import CategorySection from "./widgets/CategorySection";
import TimelineSection from "./widgets/TimelineSection";
import SenderSection from "./widgets/SenderSection";
import CardListSection from "./widgets/CardListSection";
import TableSection from "./widgets/TableSection";

interface SheetData {
  headers: string[];
  rows: Record<string, string>[];
  schema: ColMeta[];
  fetchedAt: string;
}

interface Props { userEmail: string; }

export default function Dashboard({ userEmail }: Props) {
  const [data, setData] = useState<SheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allOpen, setAllOpen] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<string>("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sheet", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
      setLastRefresh(new Date().toLocaleTimeString("ko-KR"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "데이터 로드 실패");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const hasCat = data?.schema.some((c) => c.type === "category");
  const hasDt = data?.schema.some((c) => c.type === "datetime");
  const hasEmail = data?.schema.some((c) => c.type === "email");
  const hasLong = data?.schema.some((c) => c.type === "longtext" || c.type === "freetext");

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 20px" }}>
      {/* Top bar */}
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: 28, flexWrap: "wrap", gap: 12,
      }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>
            📊 Gmail 대시보드
          </h1>
          {lastRefresh && (
            <div style={{ fontSize: 11, color: "var(--text-mute)", marginTop: 2 }}>
              마지막 갱신: {lastRefresh}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            onClick={() => setAllOpen((o) => !o)}
            style={{
              padding: "7px 14px", fontSize: 12, borderRadius: 8, cursor: "pointer",
              background: "var(--surface)", border: "1px solid var(--border)",
              color: "var(--text-dim)", fontFamily: "inherit",
            }}>
            {allOpen ? "모두 닫기" : "모두 펼치기"}
          </button>
          <button
            onClick={fetchData}
            disabled={loading}
            style={{
              padding: "7px 14px", fontSize: 12, borderRadius: 8, cursor: "pointer",
              background: "var(--accent)", border: "none",
              color: "oklch(10% 0 0)", fontFamily: "inherit", fontWeight: 600,
              opacity: loading ? 0.6 : 1,
            }}>
            {loading ? "로딩 중…" : "↻ 리프레시"}
          </button>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            style={{
              padding: "7px 14px", fontSize: 12, borderRadius: 8, cursor: "pointer",
              background: "transparent", border: "1px solid var(--border)",
              color: "var(--text-mute)", fontFamily: "inherit",
            }}>
            로그아웃
          </button>
        </div>
      </header>

      {/* User info */}
      <div style={{ marginBottom: 20, fontSize: 12, color: "var(--text-mute)" }}>
        {userEmail} ·{" "}
        {data && `${process.env.NEXT_PUBLIC_SHEET_TAB ?? "받은편지함 정리"} · ${data.rows.length}행`}
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: "color-mix(in oklch, var(--accent-2) 12%, transparent)",
          border: "1px solid color-mix(in oklch, var(--accent-2) 30%, transparent)",
          borderRadius: 10, padding: "14px 18px", marginBottom: 20,
          color: "var(--accent-2)", fontSize: 13,
        }}>
          ⚠️ {error}
          {error.includes("GOOGLE_SERVICE_ACCOUNT_JSON") && (
            <div style={{ marginTop: 6, fontSize: 11, color: "var(--text-mute)" }}>
              .env.local에 서비스 계정 JSON을 설정하세요.
            </div>
          )}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && !data && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[120, 80, 80, 200].map((h, i) => (
            <div key={i} style={{
              height: h, borderRadius: 12,
              background: "linear-gradient(90deg, var(--surface) 25%, var(--surface-2) 50%, var(--surface) 75%)",
              backgroundSize: "400% 100%",
              animation: "shimmer 1.5s ease infinite",
            }} />
          ))}
          <style>{`@keyframes shimmer { 0%{background-position:100% 0} 100%{background-position:-100% 0} }`}</style>
        </div>
      )}

      {/* Main content */}
      {data && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* KPI Band — always visible */}
          <KPIBand rows={data.rows} schema={data.schema} />

          {/* Timeline */}
          {hasDt && (
            <CollapsibleSection title="시간대 분석" icon="📅" forceOpen={allOpen || undefined}>
              <TimelineSection rows={data.rows} schema={data.schema} />
            </CollapsibleSection>
          )}

          {/* Category */}
          {hasCat && (
            <CollapsibleSection title="카테고리 분포" icon="🏷️" forceOpen={allOpen || undefined}>
              <CategorySection rows={data.rows} schema={data.schema} />
            </CollapsibleSection>
          )}

          {/* Sender */}
          {hasEmail && (
            <CollapsibleSection title="발신자 랭킹" icon="📬" forceOpen={allOpen || undefined}>
              <SenderSection rows={data.rows} schema={data.schema} />
            </CollapsibleSection>
          )}

          {/* Card review */}
          {hasLong && (
            <CollapsibleSection title="검토 뷰" icon="📋" forceOpen={allOpen || undefined}>
              <CardListSection rows={data.rows} schema={data.schema} />
            </CollapsibleSection>
          )}

          {/* Full table — always visible */}
          <CollapsibleSection title="전체 데이터 테이블" icon="🗂️" defaultOpen forceOpen={allOpen || undefined}>
            <TableSection rows={data.rows} schema={data.schema} headers={data.headers} />
          </CollapsibleSection>
        </div>
      )}
    </div>
  );
}
