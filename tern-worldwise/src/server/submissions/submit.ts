import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { submissionSchema, prefillDraft, privacyVersion } from "@/features/questions/contracts";
import { HttpError } from "@/server/http";
import { Prisma } from "@prisma/client";
export async function submitQuestion(input: unknown, submissionKey: string) {
  const data = submissionSchema.parse(input);
  const payloadHash = createHash("sha256").update(JSON.stringify(data)).digest("hex");
  const replay = async () => {
    const existing = await prisma.questionSubmission.findUnique({ where: { submissionKey }, select: { id: true, payloadHash: true } });
    if (!existing) return null;
    if (existing.payloadHash !== payloadHash) throw new HttpError(409, "Dieser Einreichungsschlüssel wurde bereits für andere Angaben verwendet.");
    return { id: existing.id };
  };
  const existing = await replay();
  if (existing) return existing;
  const original = { question: data.question, correctAnswer: data.correct_answer, wrongAnswerA: data.wrong_answer_a ?? null, wrongAnswerB: data.wrong_answer_b ?? null, lat: data.lat ?? null, lng: data.lng ?? null };
  try {
    return await prisma.$transaction(async tx => {
      const similar = await tx.questionSubmission.findFirst({ where: { question: { equals: data.question, mode: "insensitive" } }, select: { id: true } });
      return tx.questionSubmission.create({ data: { ...original, submissionKey, payloadHash, privacyVersion, duplicateOf: similar?.id, draft: prefillDraft(original), notification: { create: {} } }, select: { id: true } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const repeated = await replay();
      if (repeated) return repeated;
    }
    throw error;
  }
}
