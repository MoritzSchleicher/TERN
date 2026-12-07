import { z } from "zod";
import { ok } from "@/app/api/utils/response";
import { readJson, route } from "@/server/http";
import { checkOrigin } from "@/server/auth/session";
import { rateLimit } from "@/server/auth/rate-limit";
import { submitQuestion } from "@/server/submissions/submit";
export async function POST(req: Request) {
  return route(async () => {
    checkOrigin(req);
    await rateLimit(req, "submission", 20, 60);
    const key = z.uuid().parse(req.headers.get("idempotency-key"));
    return ok(await submitQuestion(await readJson(req), key), { status: 201 });
  });
}
