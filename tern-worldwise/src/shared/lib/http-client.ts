export type FieldError = { field: string; message: string };
export class ApiError extends Error {
  constructor(message: string, public status: number, public details: FieldError[] = []) { super(message); }
}
export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try { response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } }); }
  catch { throw new ApiError("Keine Verbindung. Deine Eingaben bleiben erhalten. Bitte erneut versuchen.", 0); }
  const body = await response.json().catch(() => null) as { ok: boolean; data: T; error?: { message: string; details?: FieldError[] } } | null;
  if (!response.ok || !body?.ok) throw new ApiError(body?.error?.message ?? "Die Anfrage ist fehlgeschlagen.", response.status, Array.isArray(body?.error?.details) ? body.error.details : []);
  return body.data;
}
