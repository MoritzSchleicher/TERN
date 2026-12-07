import "server-only";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/server/http";
import { digest } from "./session";

/** Shared PostgreSQL counter. Forwarded IP is used only behind an explicitly trusted proxy. */
export async function rateLimit(req: Request, scope: string, limit: number, minutes: number) {
  const address = process.env.TRUST_PROXY === "true" ? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown" : "shared";
  const window = Math.floor(Date.now() / (minutes * 60000));
  const key = digest(`${scope}:${address}:${window}`);
  const bucket = await prisma.rateBucket.upsert({ where: { key }, create: { key, count: 1, expiresAt: new Date((window + 1) * minutes * 60000) }, update: { count: { increment: 1 } } });
  if (bucket.count > limit) throw new HttpError(429, "Zu viele Versuche. Bitte später erneut versuchen.");
}
