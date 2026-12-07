import { fail } from "@/app/api/utils/response";
import { requireAdmin } from "@/server/auth/session";
import { route } from "@/server/http";
export const runtime = "nodejs";
export async function POST(req: Request) {
  return route(async () => {
    await requireAdmin(req);
    return fail(process.env.AI_FILL_ENABLED === "true"
      ? "KI-Ergänzung ist für diesen Release nicht freigeschaltet."
      : "KI-Ergänzung ist deaktiviert.", 503);
  });
}
