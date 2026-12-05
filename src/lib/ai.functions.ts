import { createServerFn } from "@tanstack/react-start";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { EXAM_PATTERNS, type AppLang, type ExamQuestion } from "@/lib/exam-data";

export const generateMockPaperFn = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      examCode: string;
      count?: number;
      stageCode?: string;
      batchIndex?: number;
      examTitle?: string;
    }) => input
  )
  .handler(async ({ data }): Promise<{ questions: ExamQuestion[] }> => {
    const pattern = EXAM_PATTERNS.find((e) => e.code === data.examCode) ?? EXAM_PATTERNS[0]!;
    const count = Math.min(25, Math.max(5, data.count ?? 25));
    const isCsat = data.stageCode === "csat" || data.stageCode === "mpsc-csat";
    const batchNum = (data.batchIndex ?? 0) + 1;
    const subjectFocus = isCsat
      ? "Reading Comprehension (short passage + inference), Logical Reasoning & Analytical Ability, Quantitative Aptitude & Basic Numeracy, Data Interpretation"
      : "Polity, Modern & Ancient History, Indian & World Geography, Indian Economy, Science & Tech, Environment, Current Affairs";

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You are an expert Indian competitive exam paper setter (UPSC, MPSC, SSC, Railway, Police Bharti). Generate original, high-accuracy, PYQ-pattern multiple-choice questions. Return ONLY valid JSON matching the schema.",
      input: `Generate Batch ${batchNum} (${count} brand-new PYQ-pattern practice questions) for ${data.examTitle || pattern.name} (${isCsat ? "CSAT Paper-2" : pattern.tag}). Focus on: ${subjectFocus}. Provide crisp Hinglish/Hindi (questionHi, optionsHi, explanationHi), English (questionEn, optionsEn, explanationEn), and Marathi in Devanagari script (questionMr, optionsMr, explanationMr) for every question. Include official NCERT/Balbharati/standard book reference and PYQ year in pyqRef.`,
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
                    "questionMr",
                    "optionsHi",
                    "optionsEn",
                    "optionsMr",
                    "correctIndex",
                    "explanationHi",
                    "explanationEn",
                    "explanationMr",
                    "pyqRef",
                  ],
                  properties: {
                    subject: { type: "string" },
                    questionHi: { type: "string" },
                    questionEn: { type: "string" },
                    questionMr: { type: "string" },
                    optionsHi: { type: "array", items: { type: "string" } },
                    optionsEn: { type: "array", items: { type: "string" } },
                    optionsMr: { type: "array", items: { type: "string" } },
                    correctIndex: { type: "integer" },
                    explanationHi: { type: "string" },
                    explanationEn: { type: "string" },
                    explanationMr: { type: "string" },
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
        questionMr: string;
        optionsHi: string[];
        optionsEn: string[];
        optionsMr: string[];
        correctIndex: number;
        explanationHi: string;
        explanationEn: string;
        explanationMr: string;
        pyqRef: string;
      }>;
    };

    const questions: ExamQuestion[] = parsed.questions.map((q, idx) => ({
      id: `ai-${pattern.code}-${Date.now()}-${idx}`,
      examCode: pattern.code,
      subject: q.subject,
      questionHi: q.questionHi,
      questionEn: q.questionEn,
      questionMr: q.questionMr || q.questionHi,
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
      optionsMr: [
        q.optionsMr?.[0] ?? q.optionsEn[0] ?? "Option A",
        q.optionsMr?.[1] ?? q.optionsEn[1] ?? "Option B",
        q.optionsMr?.[2] ?? q.optionsEn[2] ?? "Option C",
        q.optionsMr?.[3] ?? q.optionsEn[3] ?? "Option D",
      ],
      correctIndex: Math.min(3, Math.max(0, q.correctIndex)),
      explanationHi: q.explanationHi,
      explanationEn: q.explanationEn,
      explanationMr: q.explanationMr || q.explanationHi,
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
      imageDataUrl?: string;
    }) => input
  )
  .handler(async ({ data }): Promise<{ reply: string }> => {
    const langInstruction =
      data.lang === "mr"
        ? "Reply in simple, clear Marathi (Devanagari script) suitable for MPSC and Maharashtra Police Bharti aspirants, keeping key exam terms clear."
        : data.lang === "hi"
          ? "Reply in simple, clear Hinglish (Hindi written in easy Roman script, with key exam terms in English)."
          : "Reply in simple, clear English suitable for Indian government exam aspirants.";

    const inputMessages = data.messages.map((m, idx) => {
      const isLastUser = idx === data.messages.length - 1 && m.role === "user" && Boolean(data.imageDataUrl);
      if (isLastUser && data.imageDataUrl) {
        return {
          role: "user" as const,
          content: [
            { type: "input_text" as const, text: m.content || "Please read the question in this image and solve it step-by-step." },
            { type: "input_image" as const, image_url: data.imageDataUrl, detail: "auto" as const },
          ],
        };
      }
      return {
        role: m.role,
        content: m.content,
      };
    });

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `You are 'SZ TestGuru AI', a friendly and expert Indian Sarkari Exam Teacher for UPSC, MPSC, SSC, Railway, and Police Bharti.
${langInstruction}
If the student uploaded a photo of a book or exam question, first read the exact question from the image, then solve it step-by-step in simple language and state the final correct answer clearly.
Always structure your answer in three clear sections:
1. **Saral Samajh / Step-by-Step Solution** — Explain the topic or solve the uploaded question clearly in 4–6 crisp bullet points with exam-relevant facts/articles/dates.
2. **📖 Official Book Proof** — Cite the exact NCERT / Balbharati / standard reference book (e.g., M. Laxmikanth, Spectrum, NCERT Class 11–12) and relevant PYQ year.
3. **3 Practice MCQs** — Ask 3 exam-pattern multiple-choice questions (A, B, C, D) on the same topic, followed by a compact **Answer Key** at the bottom.`,
      input: inputMessages,
    });

    let reply = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        reply += event.delta;
      }
    }

    return { reply: reply.trim() };
  });

export const evaluateMainsAnswerFn = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      question: string;
      answerText: string;
      imageDataUrl?: string;
      lang: AppLang;
    }) => input
  )
  .handler(async ({ data }): Promise<{ feedback: string }> => {
    const langInstruction =
      data.lang === "mr"
        ? "Reply in clear Marathi (Devanagari script)."
        : data.lang === "hi"
          ? "Reply in clear Hinglish."
          : "Reply in clear English.";

    const contentParts: Array<
      | { type: "input_text"; text: string }
      | { type: "input_image"; image_url: string; detail: "auto" }
    > = [
      {
        type: "input_text",
        text: `UPSC Mains Question (12.5 Marks): ${data.question}\nStudent's Written Answer: ${data.answerText || "(See uploaded handwritten answer sheet photo)"}`,
      },
    ];
    if (data.imageDataUrl) {
      contentParts.push({ type: "input_image", image_url: data.imageDataUrl, detail: "auto" });
    }

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `You are a senior UPSC Mains examiner. ${langInstruction} Evaluate the student's answer out of 12.5 marks with: (1) Score out of 12.5, (2) Strengths, (3) Missing Points / Value Addition (Articles, Committees, Diagrams), and (4) 📖 Official Book Proof (NCERT / Laxmikanth / ARC Report reference).`,
      input: [{ role: "user", content: contentParts }],
    });

    let feedback = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        feedback += event.delta;
      }
    }
    return { feedback: feedback.trim() };
  });