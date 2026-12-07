import { ok } from "@/app/api/utils/response";
import { checkOrigin, revokeSession } from "@/server/auth/session";
import { route } from "@/server/http";
export async function POST(req: Request) {
  return route(async () => { checkOrigin(req); await revokeSession(); return ok({ loggedOut: true }); });
}
