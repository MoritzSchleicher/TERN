import { useMemo, useRef, useState } from "react";
import { parseCoordinate, submissionSchema } from "@/features/questions/contracts";
import { ApiError, fetchJson } from "@/shared/lib/http-client";
export function useSubmissionForm() {
  const [latStr, setLatStr] = useState(""), [lngStr, setLngStr] = useState("");
  const [busy, setBusy] = useState(false), [success, setSuccess] = useState(false);
  const [message, setMessage] = useState(""), [errors, setErrors] = useState<Record<string, string>>({});
  const lock = useRef(false), key = useRef<string | null>(null);
  const coordinates = useMemo(() => {
    try { return { lat: parseCoordinate(latStr, "lat"), lng: parseCoordinate(lngStr, "lng") }; }
    catch { return {}; }
  }, [latStr, lngStr]);
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (lock.current || success) return;
    lock.current = true; setBusy(true); setMessage(""); setErrors({});
    try {
      const form = new FormData(event.currentTarget);
      const input: Record<string, unknown> = {};
      for (const field of ["question", "correct_answer", "wrong_answer_a", "wrong_answer_b"]) {
        const text = String(form.get(field) ?? "").trim();
        if (text || ["question", "correct_answer"].includes(field)) input[field] = text;
      }
      const fieldErrors: Record<string, string> = {};
      for (const field of ["lat", "lng"] as const) {
        try { input[field] = parseCoordinate(field === "lat" ? latStr : lngStr, field); }
        catch (error) { fieldErrors[field] = (error as Error).message; }
      }
      const parsed = submissionSchema.safeParse(input);
      if (!parsed.success) for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] = issue.message;
      if (Object.keys(fieldErrors).length || !parsed.success) { setErrors(fieldErrors); setMessage("Bitte die markierten Angaben prüfen."); return; }
      key.current ??= crypto.randomUUID();
      await fetchJson("/api/questions/submit", { method: "POST", headers: { "Idempotency-Key": key.current }, body: JSON.stringify(parsed.data) });
      setSuccess(true); setMessage("Deine Frage ist eingegangen. Die Redaktion prüft und ergänzt sie. Sie ist noch nicht veröffentlicht.");
    } catch (error) {
      setMessage((error as Error).message);
      if (error instanceof ApiError) {
        setErrors(Object.fromEntries(error.details.map(item => [item.field, item.message])));
        if (error.status === 409) key.current = null;
      }
    } finally { lock.current = false; setBusy(false); }
  }
  return { onSubmit, busy, success, message, errors, latStr, lngStr, setLatStr, setLngStr, coordinates };
}
