import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { draftSchema, publishSchema, prefillDraft, type Draft } from "@/features/questions/contracts";
import { HttpError } from "@/server/http";

export const moderationInput = z.object({ action: z.enum(["save", "publish", "reject", "withdraw"]), revision: z.number().int().min(0), draft: draftSchema, reason: z.string().trim().max(1000).optional() }).strict();
export async function getSubmission(id: string) {
  const item = await prisma.questionSubmission.findUnique({ where: { id }, include: { generatedQuestion: true, notification: true, events: { orderBy: { createdAt: "desc" }, take: 30 } } });
  if (!item) throw new HttpError(404, "Beitrag nicht gefunden.");
  let draft: Draft;
  if (item.draft) draft = draftSchema.parse(item.draft);
  else if (item.generatedQuestion) {
    const q = item.generatedQuestion;
    // Legacy generated questions remain available; originals below never change.
    draft = { question: q.question, answers: [...q.answers.slice(0, 3), "", "", ""].slice(0, 3), correctIndex: Math.min(q.correctIndex, 2), category: q.category, lat: q.lat, lng: q.lng, country: q.country, fact: q.fact, source: "" };
  } else draft = prefillDraft(item);
  return { id: item.id, revision: item.revision, status: item.status, published: item.generatedQuestion?.status === "approved", legacyReview: item.status === "accepted" && item.generatedQuestion?.status !== "approved", original: { question: item.question, correctAnswer: item.correctAnswer, wrongAnswerA: item.wrongAnswerA, wrongAnswerB: item.wrongAnswerB, lat: item.lat, lng: item.lng }, draft, duplicateOf: item.duplicateOf, rejectReason: item.rejectReason, createdAt: item.createdAt, notification: item.notification, events: item.events };
}
export async function moderateSubmission(id: string, input: unknown, actor: string) {
  const data = moderationInput.parse(input);
  const draft = data.action === "publish" ? publishSchema.parse(data.draft) : data.draft;
  if (data.action === "reject" && !data.reason) throw new HttpError(400, "Bitte eine Begründung für die Ablehnung angeben.");
  return prisma.$transaction(async tx => {
    // Compare-and-swap obtains a row lock; concurrent editors cannot silently overwrite.
    const claimed = await tx.questionSubmission.updateMany({ where: { id, revision: data.revision }, data: { revision: { increment: 1 } } });
    if (!claimed.count) {
      if (!await tx.questionSubmission.findUnique({ where: { id }, select: { id: true } })) throw new HttpError(404, "Beitrag nicht gefunden.");
      throw new HttpError(409, "Der Beitrag wurde inzwischen geändert. Bitte neu laden und Änderungen vergleichen.");
    }
    const submission = await tx.questionSubmission.findUniqueOrThrow({ where: { id } });
    let questionId = submission.generatedQuestionId;
    if (data.action === "publish") {
      const question = { question: draft.question, answers: draft.answers, correctIndex: draft.correctIndex, category: draft.category!, lat: draft.lat!, lng: draft.lng!, country: draft.country, fact: draft.fact, createdBy: "user" as const, status: "approved" as const };
      const published = questionId ? await tx.question.update({ where: { id: questionId }, data: question }) : await tx.question.create({ data: question });
      questionId = published.id;
    }
    if ((data.action === "withdraw" || data.action === "reject") && questionId) await tx.question.update({ where: { id: questionId }, data: { status: data.action === "reject" ? "rejected" : "pending" } });
    const status = data.action === "publish" ? "accepted" : data.action === "reject" ? "rejected" : data.action === "withdraw" ? "processing" : submission.status === "accepted" ? "accepted" : "processing";
    await tx.questionSubmission.update({ where: { id }, data: { draft, status, generatedQuestionId: questionId, rejectReason: data.action === "reject" ? data.reason : null, events: { create: { actor, action: data.action, reason: data.reason } } } });
    return { id, revision: data.revision + 1, questionId };
  });
}
export const saveSubmissionDraft = (id: string, draft: Draft, revision: number, actor: string) => moderateSubmission(id, { action: "save", draft, revision }, actor);
export const publishSubmission = (id: string, draft: Draft, revision: number, actor: string) => moderateSubmission(id, { action: "publish", draft, revision }, actor);
export const rejectSubmission = (id: string, draft: Draft, revision: number, reason: string, actor: string) => moderateSubmission(id, { action: "reject", draft, revision, reason }, actor);
