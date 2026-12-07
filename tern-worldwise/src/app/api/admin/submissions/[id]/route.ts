import { ok } from "@/app/api/utils/response";
import { requireAdmin } from "@/server/auth/session";
import { readJson, route } from "@/server/http";
import { getSubmission, moderateSubmission } from "@/server/moderation/service";
type Context = { params: Promise<{ id: string }> };
export async function GET(req: Request, context: Context) {
  return route(async () => { await requireAdmin(req); return ok(await getSubmission((await context.params).id)); });
}
export async function PATCH(req: Request, context: Context) {
  return route(async () => { const admin = await requireAdmin(req); return ok(await moderateSubmission((await context.params).id, await readJson(req), admin.adminName)); });
}
