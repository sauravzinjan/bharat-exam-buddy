import { createServerFn } from "@tanstack/react-start";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { EXAM_PATTERNS, type AppLang, type ExamQuestion } from "@/lib/exam-data";

export const generateMockPaperFn = createServerFn({ method: "POST" })
  .inputValidator((input: { examCode: string; count?: number }) => input)
  .handler(async ({ data }): Promise<{ questions: ExamQuestion[] }> => {
    const pattern = EXAM_PATTERNS.find((e) => e.code === data.examCode) ?? EXAM_PATTERNS[0]!;
    const count = Math.min(15, Math.max(5, data.count ?? 10));

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You are an expert Indian competitive exam paper setter (UPSC, MPSC, SSC, Railway, Police Bharti). Generate original, high-accuracy, PYQ-pattern multiple-choice questions. Return ONLY valid JSON matching the schema.",
      input: `Generate ${count} brand-new PYQ-pattern practice questions for ${pattern.name} (${pattern.tag}). Cover diverse subjects: Polity, History, Geography, Economy, Science & Tech, Current Affairs. Provide both crisp Hinglish/Hindi (questionHi, optionsHi, explanationHi) and English (questionEn, optionsEn, explanationEn) for every question.`,
      text: {
        format: {
          type: "json_schema",
          name: "mock_paper_questions",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["questions"],
            properties: {
              questions: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: [
                    "subject",
                    "questionHi",
                    "questionEn",
                    "optionsHi",
                    "optionsEn",
                    "correctIndex",
                    "explanationHi",
                    "explanationEn",
                    "pyqRef",
                  ],
                  properties: {
                    subject: { type: "string" },
                    questionHi: { type: "string" },
                    questionEn: { type: "string" },
                    optionsHi: { type: "array", items: { type: "string" } },
                    optionsEn: { type: "array", items: { type: "string" } },
                    correctIndex: { type: "integer" },
                    explanationHi: { type: "string" },
                    explanationEn: { type: "string" },
                    pyqRef: { type: "string" },
                  },
                },
              },
            },
          },
        },
      },
    });

    let fullText = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        fullText += event.delta;
      }
    }

    const parsed = JSON.parse(fullText) as {
      questions: Array<{
        subject: string;
        questionHi: string;
        questionEn: string;
        optionsHi: string[];
        optionsEn: string[];
        correctIndex: number;
        explanationHi: string;
        explanationEn: string;
        pyqRef: string;
      }>;
    };

    const questions: ExamQuestion[] = parsed.questions.map((q, idx) => ({
      id: `ai-${pattern.code}-${Date.now()}-${idx}`,
      examCode: pattern.code,
      subject: q.subject,
      questionHi: q.questionHi,
      questionEn: q.questionEn,
      optionsHi: [
        q.optionsHi[0] ?? "Option A",
        q.optionsHi[1] ?? "Option B",
        q.optionsHi[2] ?? "Option C",
        q.optionsHi[3] ?? "Option D",
      ],
      optionsEn: [
        q.optionsEn[0] ?? "Option A",
        q.optionsEn[1] ?? "Option B",
        q.optionsEn[2] ?? "Option C",
        q.optionsEn[3] ?? "Option D",
      ],
      correctIndex: Math.min(3, Math.max(0, q.correctIndex)),
      explanationHi: q.explanationHi,
      explanationEn: q.explanationEn,
      pyqRef: q.pyqRef || `${pattern.name} AI PYQ`,
    }));

    return { questions };
  });

export const askExamTeacherFn = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      lang: AppLang;
      subject?: string;
    }) => input
  )
  .handler(async ({ data }): Promise<{ reply: string }> => {
    const langInstruction =
      data.lang === "hi"
        ? "Reply in simple, clear Hinglish (Hindi written in easy Roman script, with key exam terms in English)."
        : "Reply in simple, clear English suitable for Indian government exam aspirants.";

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `You are 'SZ TestGuru AI', a friendly and expert Indian Sarkari Exam Teacher for UPSC, MPSC, SSC, Railway, and Police Bharti.
${langInstruction}
Always structure your answer in two clear sections:
1. **Saral Samajh (Key Points)** — Explain the topic or PYQ clearly in 4–6 crisp bullet points with exam-relevant facts/articles/dates.
2. **3 Practice MCQs** — Ask 3 exam-pattern multiple-choice questions (A, B, C, D) on the same topic, followed by a compact **Answer Key** at the bottom.`,
      input: data.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    let reply = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        reply += event.delta;
      }
    }

    return { reply: reply.trim() };
  });