import { z } from "zod";
import { ok } from "@/app/api/utils/response";
import { checkOrigin, createSession } from "@/server/auth/session";
import { verifyPassword, safeReturnTo } from "@/server/auth/password";
import { rateLimit } from "@/server/auth/rate-limit";
import { HttpError, readJson, route } from "@/server/http";
export async function POST(req: Request) {
  return route(async () => {
    checkOrigin(req);
    await rateLimit(req, "login", 10, 15);
    const data = z.object({ name: z.string().max(100), password: z.string().max(1024), returnTo: z.string().optional() }).parse(await readJson(req, 4096));
    const configured = process.env.ADMIN_PASSWORD_HASH;
    if (!configured || !process.env.ADMIN_NAME) throw new HttpError(503, "Admin-Zugang ist noch nicht eingerichtet.");
    const valid = verifyPassword(data.password, configured);
    if (!valid || data.name !== process.env.ADMIN_NAME) throw new HttpError(401, "Adminname oder Passwort stimmt nicht.");
    await createSession();
    return ok({ returnTo: safeReturnTo(data.returnTo) });
  });
}
