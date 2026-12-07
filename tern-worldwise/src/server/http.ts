import "server-only";
import { z } from "zod";
import { fail } from "@/app/api/utils/response";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function readJson(req: Request, maxBytes = 16384): Promise<unknown> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) throw new HttpError(415, "JSON erwartet.");
  if (Number(req.headers.get("content-length")) > maxBytes) throw new HttpError(413, "Anfrage zu groß.");
  const reader = req.body?.getReader();
  if (!reader) throw new HttpError(400, "Leere Anfrage.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) { await reader.cancel(); throw new HttpError(413, "Anfrage zu groß."); }
    chunks.push(value);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw new HttpError(400, "Ungültiges JSON."); }
}
export async function route(action: () => Promise<Response>): Promise<Response> {
  try { return await action(); }
  catch (error) {
    if (error instanceof HttpError) return fail(error.message, error.status);
    if (error instanceof z.ZodError) return fail("Bitte die markierten Eingaben prüfen.", 400, error.issues.map(i => ({ field: i.path.join("."), message: i.message })));
    return fail("Die Anfrage konnte nicht verarbeitet werden. Bitte erneut versuchen.", 500);
  }
}
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  take: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().trim().max(300).optional(),
});
