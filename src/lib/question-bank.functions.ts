import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { bankQuestionSchema, resolveMock, appendUniqueQuestions } from "@/lib/mock-paper";

export const loadQuestionBankFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ examCode: z.string(), stageCode: z.string().optional() }))
  .handler(async ({ data, context }) => {
    const mock = resolveMock(data.examCode, data.stageCode);
    const { data: rows, error } = await context.supabase.from("question_bank")
      .select("question,source").eq("exam_code", mock.examCode).eq("stage_code", mock.bankStage)
      .order("created_at", { ascending: false }).limit(500);
    if (error) {
      console.error("mock_bank_read_failed", { code: error.code, message: error.message });
      return { questions: [], available: false };
    }
    const questions = (rows ?? []).flatMap((row) => {
      const parsed = bankQuestionSchema.safeParse(row.question);
      return parsed.success && parsed.data.examCode === mock.examCode ? [parsed.data] : [];
    });
    return { questions: appendUniqueQuestions([], questions, 500), available: true };
  });