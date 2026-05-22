export interface SheetResult {
  headers: string[];
  rows: Record<string, string>[];
  fetchedAt: string;
}

export async function getSheetData(accessToken: string): Promise<SheetResult> {
  const sheetId = process.env.GOOGLE_SHEETS_ID;
  if (!sheetId) throw new Error("GOOGLE_SHEETS_ID not set");

  const tab = process.env.GOOGLE_SHEET_TAB ?? "Sheet1";
  const range = encodeURIComponent(`${tab}!A:Z`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Sheets API ${res.status}: ${body}`);
  }

  const json = await res.json();
  const values: string[][] = json.values ?? [];
  if (values.length < 2) return { headers: [], rows: [], fetchedAt: new Date().toISOString() };

  const headers = values[0];
  const rows = values.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = row[i] ?? ""; });
    return obj;
  });

  return { headers, rows, fetchedAt: new Date().toISOString() };
}
