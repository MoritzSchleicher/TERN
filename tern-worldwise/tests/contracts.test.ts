import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCoordinate, submissionSchema, prefillDraft, publishSchema, draftSchema } from "../src/features/questions/contracts";
import { hashPassword, verifyPassword, safeReturnTo } from "../src/server/auth/password";
test("coordinate contract preserves zero, decimal comma, compass signs and boundaries", () => {
  for (const [text, axis, expected] of [["0", "lat", 0], ["48,5°N", "lat", 48.5], ["7.8W", "lng", -7.8], ["90S", "lat", -90], ["-180", "lng", -180]] as const) assert.equal(parseCoordinate(text, axis), expected);
  for (const value of ["91", "48abc", "1.2.3", "-40N", "12E", "Infinity"]) assert.throws(() => parseCoordinate(value, "lat"));
  assert.equal(parseCoordinate("", "lng"), undefined);
});
test("submission trims, rejects duplicate answers, untrusted fields and excess length", () => {
  assert.equal(submissionSchema.parse({ question: " Test? ", correct_answer: " A ", lng: 0 }).lng, 0);
  for (const value of [{ question: " ", correct_answer: "A" }, { question: "q", correct_answer: "A", wrong_answer_b: " a " }, { question: "q", correct_answer: "A", status: "approved" }, { question: "q".repeat(301), correct_answer: "A" }]) assert.equal(submissionSchema.safeParse(value).success, false);
});
test("prefill preserves supplied answer and partial coordinates; incomplete draft cannot publish", () => {
  const original = { question: "Frage?", correctAnswer: "Richtig", wrongAnswerA: null, wrongAnswerB: "Falsch", lat: 0, lng: null };
  const draft = prefillDraft(original);
  assert.deepEqual(draft.answers, ["Richtig", "", "Falsch"]);
  assert.equal(draft.lat, 0); assert.equal(draft.lng, null);
  assert.equal(draftSchema.safeParse(draft).success, true);
  assert.equal(publishSchema.safeParse(draft).success, false);
  const complete = { ...draft, answers: ["A", "B", "C"], category: "nature", lng: 0, country: "Land", fact: "Wissen" };
  assert.equal(publishSchema.safeParse(complete).success, true);
  assert.equal(publishSchema.safeParse({ ...complete, correctIndex: 3 }).success, false);
  assert.equal(publishSchema.safeParse({ ...complete, answers: ["A", "B"] }).success, false);
});
test("password hashes and internal return destinations", () => {
  const hash = hashPassword("local-test-password");
  assert.equal(verifyPassword("local-test-password", hash), true);
  assert.equal(verifyPassword("wrong", hash), false);
  assert.equal(safeReturnTo("/admin/submissions/abc"), "/admin/submissions/abc");
  for (const path of ["//evil.test", "https://evil.test", "/admin/../evil", "/admin\\evil"]) assert.equal(safeReturnTo(path), "/admin");
});
