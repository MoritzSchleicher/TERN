import { prisma } from "@/lib/prisma";
import { ok } from "@/app/api/utils/response";
import { paginationSchema, route, HttpError } from "@/server/http";
import { requireAdmin } from "@/server/auth/session";
import { categorySchema } from "@/features/questions/contracts";
import { toQuestionDTO } from "@/lib/helpers/question.dto";
export async function GET(req: Request) {
  return route(async () => {
    const { page, take, q, category } = paginationSchema.extend({ category: categorySchema.optional() }).parse(Object.fromEntries(new URL(req.url).searchParams));
    const where = { status: "approved" as const, ...(category ? { category } : {}), ...(q ? { question: { contains: q, mode: "insensitive" as const } } : {}) };
    const [items, total] = await Promise.all([prisma.question.findMany({ where, take, skip: (page - 1) * take, orderBy: { createdAt: "desc" } }), prisma.question.count({ where })]);
    return ok({ items: items.map(toQuestionDTO), total, page, take, pages: Math.ceil(total / take) });
  });
}
export async function POST(req: Request) {
  return route(async () => { await requireAdmin(req); throw new HttpError(405, "Fragen über die redaktionelle Freigabe erstellen."); });
}
