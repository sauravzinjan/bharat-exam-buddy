import { z } from "zod";
import { EXAM_CATALOG } from "@/lib/exam-catalog";
import { EXAM_PATTERNS, type ExamQuestion } from "@/lib/exam-data";

export const MOCK_BATCH_SIZE = 15;
export const MOCK_BATCH_GAP_MS = 2000;

const options = z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]);
export const generatedQuestionSchema = z.object({
  subject: z.string().min(1),
  questionHi: z.string().min(1), questionEn: z.string().min(1), questionMr: z.string().min(1),
  optionsHi: options, optionsEn: options, optionsMr: options,
  correctIndex: z.number().int().min(0).max(3),
  explanationHi: z.string().min(1), explanationEn: z.string().min(1), explanationMr: z.string().min(1),
  pyqRef: z.string(),
});
export const bankQuestionSchema = generatedQuestionSchema.extend({ id: z.string(), examCode: z.string() });

export function resolveMock(examCode: string, stageCode?: string) {
  const exam = EXAM_CATALOG.find((e) => e.examCode === examCode);
  const pattern = EXAM_PATTERNS.find((p) => p.code === examCode);
  if (!exam && !pattern) throw new Error("Unknown exam");
  const stage = stageCode ? exam?.stages.find((s) => s.code === stageCode && s.type === "mcq") : undefined;
  if (stageCode && !stage) throw new Error("Unknown MCQ stage");
  const defaultStage = exam?.stages.find((s) => s.type === "mcq");
  const selected = stage ?? defaultStage;
  const isCsat = selected?.code === "csat" || selected?.code === "mpsc-csat";
  return {
    examCode,
    stageCode: selected?.code ?? "written",
    bankStage: isCsat ? "csat" : selected?.code === "prelims" || selected?.code === "rajyaseva" ? "gs" : selected?.code ?? "written",
    totalQuestions: selected?.totalQuestions ?? pattern?.totalQuestions ?? 100,
    isCsat,
    title: exam?.nameEn ?? pattern?.name ?? examCode,
  };
}

export const mockBatchInputSchema = z.object({
  examCode: z.string().min(1), stageCode: z.string().optional(),
  count: z.number().int().min(1).max(MOCK_BATCH_SIZE),
  batchIndex: z.number().int().min(0).max(20),
  exclude: z.array(z.string().max(3000)).max(100).default([]),
}).superRefine((input, ctx) => {
  try { resolveMock(input.examCode, input.stageCode); }
  catch { ctx.addIssue({ code: "custom", message: "Invalid exam/stage" }); }
});
export type MockBatchInput = z.infer<typeof mockBatchInputSchema>;

export function questionKey(q: Pick<ExamQuestion, "questionEn">) {
  return q.questionEn.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

export function parseGeneratedPaper(text: string, count: number, examCode: string, exclude: string[] = []): ExamQuestion[] {
  const parsed = z.object({ questions: z.array(generatedQuestionSchema).length(count) }).parse(JSON.parse(text));
  const seen = new Set(exclude.map((questionEn) => questionKey({ questionEn })));
  return parsed.questions.map((q) => {
    const key = questionKey(q);
    if (seen.has(key)) throw new Error("Duplicate question in generated paper");
    seen.add(key);
    for (const opts of [q.optionsEn, q.optionsHi, q.optionsMr]) {
      if (new Set(opts.map((option) => option.trim().toLowerCase())).size !== 4) throw new Error("Duplicate options");
    }
    return { ...q, examCode, id: crypto.randomUUID() };
  });
}

export function appendUniqueQuestions(existing: ExamQuestion[], incoming: ExamQuestion[], target: number) {
  const seen = new Set(existing.map(questionKey));
  const combined = [...existing];
  for (const q of incoming) {
    const key = questionKey(q);
    if (seen.has(key) || combined.length >= target) continue;
    seen.add(key);
    combined.push(q);
  }
  return combined;
}

export type BatchResult = { questions: ExamQuestion[]; persisted: boolean };
export const mockStreamEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("progress") }),
  z.object({ type: z.literal("ready"), questions: z.array(bankQuestionSchema), persisted: z.boolean() }),
  z.object({ type: z.literal("failed"), category: z.string(), requestId: z.string() }),
]);

// No retries: a failed/ambiguous inference can already have billed. Stop AI and use the bank.
export async function prepareSequentialPaper({ target, backup, generate, update, wait, active }: {
  target: number;
  backup: ExamQuestion[];
  generate: (count: number, batchIndex: number, previous: ExamQuestion[]) => Promise<BatchResult>;
  update: (questions: ExamQuestion[], source: "ai" | "bank", persisted: boolean) => void;
  wait: (ms: number) => Promise<void>;
  active: () => boolean;
}): Promise<{ questions: ExamQuestion[]; complete: boolean; fallback: boolean }> {
  let questions: ExamQuestion[] = [];
  let fallback = false;
  for (let batchIndex = 0; questions.length < target && active(); batchIndex++) {
    if (batchIndex > 0) await wait(MOCK_BATCH_GAP_MS);
    if (!active()) break;
    try {
      const count = Math.min(MOCK_BATCH_SIZE, target - questions.length);
      const result = await generate(count, batchIndex, questions);
      if (!active()) break;
      const next = appendUniqueQuestions(questions, result.questions, target);
      if (next.length !== questions.length + count) throw new Error("Incomplete batch");
      questions = next;
      update(questions, "ai", result.persisted);
    } catch {
      fallback = true;
      if (!active()) break;
      questions = appendUniqueQuestions(questions, backup, target);
      update(questions, "bank", true);
      break;
    }
  }
  return { questions, complete: questions.length === target, fallback };
}