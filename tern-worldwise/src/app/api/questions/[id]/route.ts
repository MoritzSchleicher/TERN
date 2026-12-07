import { prisma } from "@/lib/prisma";
import { ok } from "@/app/api/utils/response";
import { route, HttpError } from "@/server/http";
import { requireAdmin } from "@/server/auth/session";
import { toQuestionDTO } from "@/lib/helpers/question.dto";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return route(async () => {
    const { id } = await params;
    const item = await prisma.question.findFirst({ where: { id, status: "approved" } });
    if (!item) throw new HttpError(404, "Frage nicht gefunden.");
    return ok(toQuestionDTO(item));
  });
}
export async function PATCH(req: Request) {
  return route(async () => { await requireAdmin(req); throw new HttpError(405, "Änderungen als Entwurf im Admin-Panel prüfen und veröffentlichen."); });
}
export async function DELETE(req: Request) {
  return route(async () => { await requireAdmin(req); throw new HttpError(405, "Freigabe im Admin-Panel zurücknehmen."); });
}
