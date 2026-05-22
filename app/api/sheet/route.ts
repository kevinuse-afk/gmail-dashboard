import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getSheetData } from "@/lib/sheets";
import { inferSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (session.error === "RefreshTokenError") {
    return NextResponse.json({ error: "TokenExpired" }, { status: 401 });
  }

  if (!session.accessToken) {
    return NextResponse.json({ error: "No access token — 다시 로그인하세요" }, { status: 401 });
  }

  try {
    const { headers, rows, fetchedAt } = await getSheetData(session.accessToken);
    const schema = inferSchema(headers, rows);
    return NextResponse.json({ headers, rows, schema, fetchedAt });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
