import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { calculateExamResult, EXAM_PATTERNS, pickLang, SAMPLE_QUESTIONS } from "@/lib/exam-data";
import { useApp } from "@/lib/app-context";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/quick-quiz")({
  head: () => ({
    meta: [
      { title: "Quick Quiz — SZ TestGuru AI" },
      { name: "description", content: "5-question fast PYQ practice quiz with instant explanations." },
      { property: "og:title", content: "Quick Quiz — SZ TestGuru AI" },
      { property: "og:description", content: "Fast 5-question PYQ practice quiz for UPSC, MPSC, SSC, and Police Bharti." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QuickQuizPage,
});

function QuickQuizPage() {
  const { lang, saveAttempt } = useApp();
  const quizQuestions = SAMPLE_QUESTIONS.slice(0, 5);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);

  const q = quizQuestions[idx]!;
  const chosen = answers[q.id];
  const opts = pickLang(lang, q.optionsHi, q.optionsEn, q.optionsMr);

  function handleFinish() {
    const pattern = EXAM_PATTERNS[0]!;
    const summary = calculateExamResult(quizQuestions, answers, { ...pattern, negativeMarks: 0, marksPerQuestion: 2 });
    saveAttempt({
      exam_code: "QUICK_QUIZ",
      exam_name: "Quick PYQ Quiz",
      mode: "quick_quiz",
      total_questions: summary.totalQuestions,
      correct_count: summary.correctCount,
      wrong_count: summary.wrongCount,
      unanswered_count: summary.unansweredCount,
      score: summary.score,
      max_marks: summary.maxMarks,
      percentile: summary.percentile,
      time_taken_seconds: 120,
      subject_breakdown: summary.subjectBreakdown,
    });
    setDone(true);
  }

  if (done) {
    const correct = quizQuestions.filter((item) => answers[item.id] === item.correctIndex).length;
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h1 className="text-2xl font-bold text-foreground">
            {pickLang(lang, "Quick Quiz Poora Hua!", "Quick Quiz Complete!", "क्विक क्विझ पूर्ण झाले!")}
          </h1>
          <p className="mt-3 text-4xl font-bold text-primary">
            {correct} / {quizQuestions.length}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {pickLang(
              lang,
              "Aapka score Progress Dashboard mein save ho gaya hai.",
              "Your score has been saved to your Progress Dashboard.",
              "तुमचे गुण प्रगती डॅशबोर्डमध्ये सेव्ह झाले आहेत."
            )}
          </p>
          <Button
            className="mt-6 gap-1.5"
            onClick={() => {
              setAnswers({});
              setIdx(0);
              setDone(false);
            }}
          >
            <RotateCcw className="h-4 w-4" />
            {pickLang(lang, "Dobara Khelein", "Play Again", "पुन्हा खेळा")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between text-xs font-semibold text-primary">
        <span>{lang === "hi" ? "Quick PYQ Quiz" : "Quick PYQ Quiz"}</span>
        <span>
          {idx + 1} / {quizQuestions.length}
        </span>
      </div>

      <div className="mt-3 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">{q.subject}</span>
        <h1 className="mt-3 text-base font-bold text-foreground sm:text-lg">
          {pickLang(lang, q.questionHi, q.questionEn, q.questionMr)}
        </h1>

        <div className="mt-4 space-y-2.5">
          {opts.map((opt, oi) => {
            const revealed = chosen !== undefined;
            const isCorrect = oi === q.correctIndex;
            const isWrongPick = chosen === oi && !isCorrect;
            return (
              <button
                key={oi}
                type="button"
                disabled={revealed}
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm transition-all ${
                  revealed && isCorrect
                    ? "border-success bg-success/10 font-semibold"
                    : revealed && isWrongPick
                      ? "border-destructive bg-destructive/10"
                      : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <span>
                  {String.fromCharCode(65 + oi)}. {opt}
                </span>
                {revealed && isCorrect && <CheckCircle2 className="h-4 w-4 text-success" />}
                {revealed && isWrongPick && <XCircle className="h-4 w-4 text-destructive" />}
              </button>
            );
          })}
        </div>

        {chosen !== undefined && (
          <div className="mt-4 rounded-xl bg-secondary/50 p-3.5 text-xs leading-relaxed text-foreground sm:text-sm">
            <span className="font-semibold text-primary">{pickLang(lang, "Samajh: ", "Explanation: ", "स्पष्टीकरण: ")}</span>
            {pickLang(lang, q.explanationHi, q.explanationEn, q.explanationMr)}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          {idx < quizQuestions.length - 1 ? (
            <Button disabled={chosen === undefined} onClick={() => setIdx((i) => i + 1)}>
              {pickLang(lang, "Agla Sawaal", "Next Question", "पुढील प्रश्न")}
            </Button>
          ) : (
            <Button disabled={chosen === undefined} onClick={handleFinish}>
              {pickLang(lang, "Result Dekhein", "See Result", "निकाल पहा")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}