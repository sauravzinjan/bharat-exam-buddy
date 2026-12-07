import { describe, expect, it, vi } from "vitest";
import { MOCK_BATCH_GAP_MS, parseGeneratedPaper, prepareSequentialPaper, resolveMock, appendUniqueQuestions } from "@/lib/mock-paper";
import { SAMPLE_QUESTIONS, type ExamQuestion } from "@/lib/exam-data";

function questions(count: number, prefix = "ai"): ExamQuestion[] {
  const sample = SAMPLE_QUESTIONS[0];
  if (!sample) throw new Error("Missing fixture");
  return Array.from({ length: count }, (_, i) => ({ ...sample, id: `${prefix}-${i}`, questionEn: `${prefix} unique question ${i}` }));
}

describe("Mock reliability rules", () => {
  it.each([['UPSC_GS1', 'prelims'], ['MPSC_PRE', 'rajyaseva']])("%s GS completes exactly 100 using sequential batches of 15", async (examCode, stageCode) => {
    const sizes: number[] = []; const events: string[] = []; let running = 0; let maxRunning = 0;
    const result = await prepareSequentialPaper({
      target: resolveMock(examCode, stageCode).totalQuestions, backup: [], active: () => true,
      wait: async (ms) => { expect(ms).toBe(2000); events.push("gap"); },
      generate: async (count, batch) => { running++; maxRunning = Math.max(maxRunning, running); sizes.push(count); events.push("generate"); await Promise.resolve(); running--; return { questions: questions(count, `b${batch}`), persisted: true }; },
      update: (qs) => { events.push(`loaded:${qs.length}`); },
    });
    expect(result.questions).toHaveLength(100); expect(result.complete).toBe(true);
    expect(sizes).toEqual([15, 15, 15, 15, 15, 15, 10]); expect(maxRunning).toBe(1);
    expect(events.slice(0, 4)).toEqual(["generate", "loaded:15", "gap", "generate"]);
  });
  it.each([['UPSC_GS1', 'csat'], ['MPSC_PRE', 'mpsc-csat']])("%s CSAT completes exactly 80 questions", async (examCode, stageCode) => {
    const sizes: number[] = [];
    const result = await prepareSequentialPaper({ target: resolveMock(examCode, stageCode).totalQuestions, backup: [], active: () => true, wait: async () => {}, update: () => {}, generate: async (count, batch) => { sizes.push(count); return { questions: questions(count, `b${batch}`), persisted: true }; } });
    expect(sizes).toEqual([15, 15, 15, 15, 15, 5]); expect(result.questions).toHaveLength(80);
    expect(MOCK_BATCH_GAP_MS).toBe(2000);
  });
  it("uses 100 saved unique questions after failure without retrying AI", async () => {
    const generate = vi.fn().mockRejectedValue(new Error("429"));
    const result = await prepareSequentialPaper({ target: 100, backup: questions(100, "bank"), generate, active: () => true, update: () => {}, wait: async () => {} });
    expect(result.complete).toBe(true); expect(result.fallback).toBe(true); expect(result.questions).toHaveLength(100); expect(generate).toHaveBeenCalledTimes(1);
  });
  it("preserves the first 15 questions when later generation fails", async () => {
    const first = questions(15); const generate = vi.fn().mockResolvedValueOnce({ questions: first, persisted: true }).mockRejectedValueOnce(new Error("Failed"));
    const result = await prepareSequentialPaper({ target: 100, backup: [...first, ...questions(85, "bank")], generate, active: () => true, update: () => {}, wait: async () => {} });
    expect(result.questions.slice(0, 15)).toEqual(first); expect(result.questions).toHaveLength(100); expect(generate).toHaveBeenCalledTimes(2);
  });
  it("never fabricates a full paper by repeating a small bank", async () => {
    const result = await prepareSequentialPaper({ target: 100, backup: questions(3), generate: async () => { throw new Error("failed"); }, active: () => true, update: () => {}, wait: async () => {} });
    expect(result.complete).toBe(false); expect(result.questions).toHaveLength(3);
    expect(appendUniqueQuestions(questions(3), questions(3), 100)).toHaveLength(3);
  });
  it("rejects invalid JSON, wrong counts, answer indices and duplicate options instead of clamping", () => {
    expect(() => parseGeneratedPaper('{"questions":', 15, 'UPSC_GS1')).toThrow();
    const sample = SAMPLE_QUESTIONS[0]; if (!sample) throw new Error("Missing fixture");
    expect(() => parseGeneratedPaper(JSON.stringify({ questions: [sample] }), 15, 'UPSC_GS1')).toThrow();
    expect(() => parseGeneratedPaper(JSON.stringify({ questions: [{ ...sample, correctIndex: 9 }] }), 1, 'UPSC_GS1')).toThrow();
    expect(() => parseGeneratedPaper(JSON.stringify({ questions: [{ ...sample, optionsEn: ['a', 'a', 'b', 'c'] }] }), 1, 'UPSC_GS1')).toThrow();
  });
  it("does not launch another batch after the student submits or leaves", async () => {
    let active = true; const generate = vi.fn(async () => ({ questions: questions(15), persisted: true }));
    await prepareSequentialPaper({ target: 100, backup: [], generate, active: () => active, update: () => { active = false; }, wait: async () => {} });
    expect(generate).toHaveBeenCalledTimes(1);
  });
});