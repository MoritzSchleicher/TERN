import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok } from "@/app/api/utils/response";
import { requireAdmin } from "@/server/auth/session";
import { paginationSchema, route } from "@/server/http";
export async function GET(req: Request) {
  return route(async () => {
    await requireAdmin(req);
    const { page, take, q, status } = paginationSchema.extend({ status: z.enum(["pending", "processing", "accepted", "rejected"]).optional() }).parse(Object.fromEntries(new URL(req.url).searchParams));
    const where = { ...(status ? { status } : {}), ...(q ? { question: { contains: q, mode: "insensitive" as const } } : {}) };
    const [items, total] = await Promise.all([prisma.questionSubmission.findMany({ where, take, skip: (page - 1) * take, orderBy: { createdAt: "desc" }, select: { id: true, question: true, status: true, createdAt: true, revision: true, duplicateOf: true, generatedQuestion: { select: { status: true } }, notification: { select: { status: true, attempts: true } } } }), prisma.questionSubmission.count({ where })]);
    return ok({ items, page, take, total, pages: Math.ceil(total / take) });
  });
}
