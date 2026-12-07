import { z } from "zod";

export const categorySchema = z.enum(["history", "geography", "culture", "nature"]);
export const limits = { question: 300, answer: 200, country: 80, fact: 500, source: 1000 } as const;
export const privacyVersion = "2026-10-12";
const answer = z.string().trim().min(1, "Bitte eine Antwort eingeben.").max(limits.answer);
export const submissionSchema = z.object({
  question: z.string().trim().min(1, "Bitte eine Frage eingeben.").max(limits.question),
  correct_answer: answer,
  wrong_answer_a: answer.optional(),
  wrong_answer_b: answer.optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
}).strict().superRefine((data, ctx) => {
  const seen = new Set<string>();
  for (const key of ["correct_answer", "wrong_answer_a", "wrong_answer_b"] as const) {
    const value = data[key]?.toLocaleLowerCase("de");
    if (value && seen.has(value)) ctx.addIssue({ code: "custom", path: [key], message: "Antworten müssen unterschiedlich sein." });
    if (value) seen.add(value);
  }
});
export type SubmissionInput = z.infer<typeof submissionSchema>;

export const draftSchema = z.object({
  question: z.string().trim().max(limits.question),
  answers: z.array(z.string().trim().max(limits.answer)).length(3),
  correctIndex: z.number().int().min(0).max(2),
  category: categorySchema.nullable(),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  country: z.string().trim().max(limits.country),
  fact: z.string().trim().max(limits.fact),
  source: z.string().trim().max(limits.source),
}).strict();
export const publishSchema = draftSchema.superRefine((data, ctx) => {
  for (const key of ["question", "country", "fact", "category", "lat", "lng"] as const) {
    if (data[key] === null || data[key] === "") ctx.addIssue({ code: "custom", path: [key], message: "Für die Veröffentlichung ergänzen." });
  }
  const seen = new Set<string>();
  data.answers.forEach((value, i) => {
    const normalized = value.toLocaleLowerCase("de");
    if (!value || seen.has(normalized)) ctx.addIssue({ code: "custom", path: ["answers", i], message: "Drei unterschiedliche, ausgefüllte Antworten sind erforderlich." });
    seen.add(normalized);
  });
});
export type Draft = z.infer<typeof draftSchema>;
export function prefillDraft(input: { question: string; correctAnswer: string; wrongAnswerA: string | null; wrongAnswerB: string | null; lat: number | null; lng: number | null }): Draft {
  return { question: input.question, answers: [input.correctAnswer, input.wrongAnswerA ?? "", input.wrongAnswerB ?? ""], correctIndex: 0, lat: input.lat, lng: input.lng, category: null, country: "", fact: "", source: "" };
}

/** Decimal degrees, optional degree sign and axis-appropriate compass suffix. */
export function parseCoordinate(input: string, axis: "lat" | "lng"): number | undefined {
  if (!input.trim()) return undefined;
  const match = /^([+-]?\d+(?:[.,]\d+)?)\s*°?\s*([NSEW])?$/i.exec(input.trim());
  if (!match) throw new Error("Dezimalgrad verwenden, z. B. 48,5 oder 48,5°N.");
  const direction = match[2]?.toUpperCase();
  if (direction && !(axis === "lat" ? ["N", "S"] : ["E", "W"]).includes(direction)) throw new Error("Himmelsrichtung passt nicht zur Koordinate.");
  let value = Number(match[1].replace(",", "."));
  if (direction && match[1].startsWith("-")) throw new Error("Entweder Vorzeichen oder Himmelsrichtung verwenden.");
  if (direction === "S" || direction === "W") value = -value;
  if (Math.abs(value) > (axis === "lat" ? 90 : 180)) throw new Error("Koordinate außerhalb des gültigen Bereichs.");
  return Object.is(value, -0) ? 0 : value;
}
