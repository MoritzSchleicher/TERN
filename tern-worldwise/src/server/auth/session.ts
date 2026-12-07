import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/server/http";
import { safeReturnTo } from "./password";

export const sessionCookie = "tern_admin";
export function digest(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new HttpError(503, "Admin-Zugang ist noch nicht eingerichtet.");
  return createHmac("sha256", secret).update(value).digest("hex");
}
export function checkOrigin(req: Request) {
  const configured = process.env.APP_BASE_URL;
  if (!configured || req.headers.get("origin") !== new URL(configured).origin) throw new HttpError(403, "Anfrageherkunft nicht erlaubt.");
}
export async function currentAdmin() {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  const session = await prisma.adminSession.findUnique({ where: { tokenHash: digest(token) } });
  if (!session || session.expiresAt <= new Date() || session.credentialVersion !== digest(process.env.ADMIN_PASSWORD_HASH ?? "")) return null;
  return session;
}
export async function requireAdmin(req?: Request) {
  if (req && !["GET", "HEAD"].includes(req.method)) checkOrigin(req);
  const admin = await currentAdmin();
  if (!admin) throw new HttpError(401, "Bitte als Admin anmelden.");
  return admin;
}
export async function requireAdminPage(path: string) {
  const admin = await currentAdmin();
  if (!admin) redirect(`/admin/login?returnTo=${encodeURIComponent(safeReturnTo(path))}`);
  return admin;
}
export async function createSession() {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
  await prisma.adminSession.create({ data: { tokenHash: digest(token), adminName: process.env.ADMIN_NAME!, credentialVersion: digest(process.env.ADMIN_PASSWORD_HASH!), expiresAt } });
  (await cookies()).set(sessionCookie, token, { httpOnly: true, secure: new URL(process.env.APP_BASE_URL!).protocol === "https:", sameSite: "strict", path: "/", expires: expiresAt });
}
export async function revokeSession() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await prisma.adminSession.deleteMany({ where: { tokenHash: digest(token) } });
  jar.delete(sessionCookie);
}
