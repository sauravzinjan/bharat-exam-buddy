import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { parseGeneratedPaper, resolveMock, questionKey, type MockBatchInput } from "@/lib/mock-paper";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function generateMockBatch(input: MockBatchInput, progress: () => void = () => {}) {
  const mock = resolveMock(input.examCode, input.stageCode);
  const stringField = { type: "string" };
  const optionField = { type: "array", items: stringField, minItems: 4, maxItems: 4 };
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: "You are an expert Indian competitive exam setter. Write original PYQ-pattern practice, not purported official PYQs. Check every answer and all four distinct options. Use authentic syllabus coverage and difficulty. Cite only known textbook chapters; never fabricate a PYQ year or an official quotation. Return the specified JSON.",
    input: `Prepare exactly ${input.count} new questions for ${mock.title}, ${mock.stageCode}, batch ${input.batchIndex + 1}. ${mock.isCsat
      ? "CSAT only: reading comprehension with the entire passage in the question, analytical reasoning, basic numeracy and data interpretation. Do not include GS trivia."
      : input.examCode === "MPSC_PRE"
        ? "Cover MPSC syllabus: Maharashtra history/geography, Indian polity, economy, science and environment. Use statement-based and application questions, not just recall."
        : "Cover the selected exam syllabus; for UPSC GS use statement-based polity, history, geography, economy, science and environment questions."}
Provide Hindi/Hinglish, English, and Marathi (Devanagari) questions, four options in the same order and explanations. correctIndex is zero-based 0..3. Keep explanations concise but justify the answer. pyqRef is a genuine textbook/topic reference with 'Original practice'; not an invented official PYQ year.
Do not repeat these earlier questions: ${JSON.stringify(input.exclude)}`,
    text: { format: { type: "json_schema", name: "mock_paper_questions", strict: true, schema: {
      type: "object", additionalProperties: false, required: ["questions"], properties: {
        questions: { type: "array", minItems: input.count, maxItems: input.count, items: {
          type: "object", additionalProperties: false,
          required: ["subject", "questionHi", "questionEn", "questionMr", "optionsHi", "optionsEn", "optionsMr", "correctIndex", "explanationHi", "explanationEn", "explanationMr", "pyqRef"],
          properties: {
            subject: stringField, questionHi: stringField, questionEn: stringField, questionMr: stringField,
            optionsHi: optionField, optionsEn: optionField, optionsMr: optionField,
            correctIndex: { type: "integer", minimum: 0, maximum: 3 },
            explanationHi: stringField, explanationEn: stringField, explanationMr: stringField, pyqRef: stringField,
          },
        } },
      },
    } } },
  });
  let text = "";
  let completed = false;
  for await (const event of stream) {
    progress();
    if (event.type === "response.output_text.delta") text += event.delta;
    if (event.type === "response.completed") completed = true;
    if (event.type === "response.failed" || event.type === "response.incomplete" || event.type === "response.refusal.delta") {
      throw new Error(`Mock generation ended: ${event.type}`);
    }
  }
  if (!completed) throw new Error("Mock stream ended without response.completed");
  return parseGeneratedPaper(text, input.count, input.examCode, input.exclude);
}

// Only trusted, validated model output is written with privileged access, never browser input.
export async function persistMockBatch(input: MockBatchInput, questions: Awaited<ReturnType<typeof generateMockBatch>>) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const stage = resolveMock(input.examCode, input.stageCode).bankStage;
  const rows = await Promise.all(questions.map(async (question) => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(questionKey(question)));
    const fingerprint = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    return { exam_code: input.examCode, stage_code: stage, fingerprint, question: { ...question }, source: "ai" };
  }));
  const { error } = await supabaseAdmin.from("question_bank").upsert(rows, { onConflict: "exam_code,stage_code,fingerprint", ignoreDuplicates: true });
  if (error) {
    console.error("mock_bank_write_failed", { code: error.code, message: error.message });
    return false;
  }
  return true;
}

export function logMockFailure(error: unknown, requestId: string) {
  if (error instanceof GatewayError) {
    console.error("mock_generation_failed", { requestId, code: error.code, httpStatus: error.httpStatus, outcome: error.outcome, recovery: error.recovery, ids: error.ids });
    return error.code;
  }
  const category = error instanceof SyntaxError ? "invalid_json" : "invalid_or_incomplete_paper";
  console.error("mock_generation_failed", { requestId, category, message: error instanceof Error ? error.message : "Unknown application error" });
  return category;
}

export async function authenticateMockRequest(request: Request): Promise<SupabaseClient<Database> | null> {
  const token = request.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Missing backend configuration");
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` }, fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.auth.getClaims(token);
  return !error && data?.claims.sub ? client : null;
}