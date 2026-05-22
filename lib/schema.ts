export type ColType =
  | "datetime"
  | "category"
  | "status"
  | "boolean"
  | "numeric"
  | "email"
  | "url"
  | "longtext"
  | "freetext";

export interface ColMeta {
  key: string;
  type: ColType;
}

const EMAIL_RE = /<[^>]+@[^>]+>|^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^https?:\/\//;

export function inferSchema(headers: string[], rows: Record<string, string>[]): ColMeta[] {
  return headers.map((key) => {
    const vals = rows.map((r) => r[key] ?? "").filter(Boolean);
    if (vals.length === 0) return { key, type: "freetext" as ColType };

    if (vals.every((v) => URL_RE.test(v))) return { key, type: "url" };

    const parsed = vals.map((v) => Date.parse(v));
    if (parsed.every((n) => !isNaN(n) && vals[0].length > 8))
      return { key, type: "datetime" };

    if (vals.some((v) => EMAIL_RE.test(v))) return { key, type: "email" };

    if (vals.every((v) => v !== "" && !isNaN(Number(v))))
      return { key, type: "numeric" };

    const uniq = new Set(vals);
    if (uniq.size === 2) return { key, type: "boolean" };
    if (uniq.size <= 10) return { key, type: "category" };

    const avgLen = vals.reduce((s, v) => s + v.length, 0) / vals.length;
    if (avgLen > 80) return { key, type: "longtext" };

    return { key, type: "freetext" };
  });
}
