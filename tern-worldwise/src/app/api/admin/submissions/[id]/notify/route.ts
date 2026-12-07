import { ok } from "@/app/api/utils/response";
import { requireAdmin } from "@/server/auth/session";
import { rateLimit } from "@/server/auth/rate-limit";
import { route } from "@/server/http";
import { requeueNotification } from "@/server/notifications/service";
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){return route(async()=>{await requireAdmin(req);await rateLimit(req,"mail-requeue",10,60);return ok(await requeueNotification((await params).id));});}
