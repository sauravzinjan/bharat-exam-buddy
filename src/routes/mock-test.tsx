import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Award,
  Bookmark,
  CheckCircle2,
  Clock,
  Grid3X3,
  Loader2,
  Play,
  RotateCcw,
  Wand2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  calculateExamResult,
  EXAM_PATTERNS,
  pickLang,
  SAMPLE_QUESTIONS,
  type ExamPattern,
  type ExamQuestion,
  type ExamResultSummary,
} from "@/lib/exam-data";
import { useApp } from "@/lib/app-context";
import { generateMockPaperFn } from "@/lib/ai.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/mock-test")({
  head: () => ({
    meta: [
      { title: "Full-Length PYQ Mock Paper — SZ TestGuru AI" },
      { name: "description", content: "UPSC, MPSC, SSC, Railway aur Police Bharti ka asli CBT exam simulator live timer aur negative marking ke saath." },
      { property: "og:title", content: "Full-Length PYQ Mock Paper — SZ TestGuru AI" },
      { property: "og:description", content: "Real CBT exam simulator with live timer, question palette, and exact negative marking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MockTestPage,
});

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function MockTestPage() {
  const { lang, saveAttempt } = useApp();
  const generatePaper = useServerFn(generateMockPaperFn);

  const [selectedCode, setSelectedCode] = useState<string>(EXAM_PATTERNS[0]!.code);
  const [stage, setStage] = useState<"select" | "exam" | "result">("select");
  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState<ExamQuestion[]>(SAMPLE_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(7200);
  const [totalSeconds, setTotalSeconds] = useState(7200);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [result, setResult] = useState<ExamResultSummary | null>(null);

  const pattern: ExamPattern = useMemo(
    () => EXAM_PATTERNS.find((e) => e.code === selectedCode) ?? EXAM_PATTERNS[0]!,
    [selectedCode]
  );

  useEffect(() => {
    if (stage !== "exam") return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage === "exam" && secondsLeft === 0) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, stage]);

  function startExam(qs: ExamQuestion[]) {
    const durationSec = pattern.durationMinutes * 60;
    setQuestions(qs);
    setAnswers({});
    setMarked({});
    setCurrentIdx(0);
    setSecondsLeft(durationSec);
    setTotalSeconds(durationSec);
    setResult(null);
    setPaletteOpen(false);
    setStage("exam");
  }

  async function handleStartAiPaper() {
    setGenerating(true);
    try {
      const res = await generatePaper({ data: { examCode: pattern.code, count: 10 } });
      if (!res.questions.length) throw new Error("Empty paper");
      toast.success(
        pickLang(
          lang,
          `${pattern.name} ke liye naya AI PYQ paper taiyar hai!`,
          `Fresh AI PYQ paper ready for ${pattern.name}!`,
          `${pattern.nameMr} साठी नवीन AI PYQ पेपर तयार आहे!`
        )
      );
      startExam(res.questions);
    } catch {
      toast.error(
        pickLang(
          lang,
          "AI paper banane mein samasya aayi. Demo PYQ paper se shuru kar rahe hain.",
          "Could not generate AI paper right now. Starting with sample PYQs.",
          "AI पेपर तयार करताना अडचण आली. डेमो PYQ पेपरने सुरुवात करत आहोत."
        )
      );
      startExam(SAMPLE_QUESTIONS);
    } finally {
      setGenerating(false);
    }
  }

  function handleSubmit() {
    const summary = calculateExamResult(questions, answers, pattern);
    setResult(summary);
    setStage("result");
    saveAttempt({
      exam_code: pattern.code,
      exam_name: pattern.name,
      mode: "full_mock",
      total_questions: summary.totalQuestions,
      correct_count: summary.correctCount,
      wrong_count: summary.wrongCount,
      unanswered_count: summary.unansweredCount,
      score: summary.score,
      max_marks: summary.maxMarks,
      percentile: summary.percentile,
      time_taken_seconds: Math.max(1, totalSeconds - secondsLeft),
      subject_breakdown: summary.subjectBreakdown,
    });
  }

  if (stage === "select") {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          {pickLang(lang, "Full-Length PYQ Mock Paper (CBT)", "Full-Length PYQ Mock Paper (CBT)", "फुल-लेन्थ PYQ मॉक पेपर (CBT)")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pickLang(
            lang,
            "Apna sarkari exam chunein—exact marks, countdown timer aur negative marking ke saath.",
            "Pick your target exam with exact marks, live timer, and negative marking.",
            "तुमची सरकारी परीक्षा निवडा—अचूक गुण, लाइव्ह टायमर आणि निगेटिव्ह मार्किंगसह."
          )}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXAM_PATTERNS.map((ex) => {
            const selected = ex.code === selectedCode;
            return (
              <button
                key={ex.code}
                type="button"
                onClick={() => setSelectedCode(ex.code)}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  selected
                    ? "border-primary bg-secondary/70 ring-2 ring-primary/20"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  {ex.tag}
                </span>
                <h2 className="mt-2 text-base font-bold text-foreground">{pickLang(lang, ex.nameHi, ex.name, ex.nameMr)}</h2>
                <div className="mt-3 grid grid-cols-2 gap-y-1 text-xs text-muted-foreground">
                  <span>{ex.totalQuestions} Qs • {ex.maxMarks} Marks</span>
                  <span>{ex.durationMinutes} Min</span>
                  <span className="col-span-2 font-medium text-foreground">
                    {pickLang(lang, `Negative: ${ex.negativeLabelHi}`, `Negative: ${ex.negativeLabel}`, `निगेटिव्ह: ${ex.negativeLabelMr}`)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-foreground">{pickLang(lang, pattern.nameHi, pattern.name, pattern.nameMr)}</h3>
            <p className="text-xs text-muted-foreground">
              {pattern.totalQuestions} {pickLang(lang, "Sawaal", "Questions", "प्रश्न")} • {pattern.maxMarks}{" "}
              {pickLang(lang, "Marks", "Marks", "गुण")} • {pattern.durationMinutes} {pickLang(lang, "Min", "Min", "मिनिटे")} •{" "}
              {pickLang(lang, pattern.negativeLabelHi, pattern.negativeLabel, pattern.negativeLabelMr)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" onClick={() => startExam(SAMPLE_QUESTIONS)} disabled={generating} className="gap-1.5">
              <Play className="h-4 w-4" />
              {pickLang(lang, "Instant Demo Paper (8 PYQs)", "Instant Demo Paper (8 PYQs)", "तात्काळ डेमो पेपर (8 PYQs)")}
            </Button>
            <Button onClick={handleStartAiPaper} disabled={generating} className="gap-1.5 font-semibold">
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              {generating
                ? pickLang(lang, "AI Paper Ban Raha Hai...", "Generating AI Paper...", "AI पेपर तयार होत आहे...")
                : pickLang(lang, "AI se Naya PYQ Paper Banayein", "Generate AI PYQ Paper", "AI ने नवीन PYQ पेपर तयार करा")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "result" && result) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-primary/20 bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">{pattern.name}</p>
              <h1 className="mt-1 text-2xl font-bold text-foreground">
                {lang === "hi" ? "Test Result & Scorecard" : "Test Result & Scorecard"}
              </h1>
            </div>
            <Button variant="outline" onClick={() => setStage("select")} className="gap-1.5">
              <RotateCcw className="h-4 w-4" />
              {lang === "hi" ? "Naya Test Dein" : "Take Another Test"}
            </Button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-primary p-4 text-primary-foreground">
              <p className="text-xs opacity-85">{lang === "hi" ? "Total Marks" : "Total Marks"}</p>
              <p className="mt-1 text-2xl font-bold">
                {result.score} <span className="text-sm font-normal opacity-80">/ {result.maxMarks}</span>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/40 p-4">
              <p className="text-xs text-muted-foreground">{lang === "hi" ? "Percentile / Rank" : "Percentile / Rank"}</p>
              <p className="mt-1 text-xl font-bold text-primary">{result.percentile}%</p>
              <p className="text-xs text-muted-foreground">Est. Rank #{result.estimatedRank}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">{lang === "hi" ? "Sahi / Galat" : "Correct / Wrong"}</p>
              <p className="mt-1 text-xl font-bold text-success">
                {result.correctCount} <span className="text-destructive">/ {result.wrongCount}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {lang === "hi" ? `Chhode: ${result.unansweredCount}` : `Skipped: ${result.unansweredCount}`}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">{lang === "hi" ? "Accuracy" : "Accuracy"}</p>
              <p className="mt-1 text-xl font-bold text-foreground">{result.accuracy}%</p>
              <p className="text-xs text-muted-foreground">{lang === "hi" ? pattern.negativeLabelHi : pattern.negativeLabel}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Award className="h-5 w-5 text-primary" />
            {lang === "hi" ? "Har Sawaal ka Detailed Solution" : "Detailed Solutions"}
          </h2>
          {questions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            const opts = pickLang(lang, q.optionsHi, q.optionsEn, q.optionsMr);
            return (
              <div key={q.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-primary">
                    Q{idx + 1} • {q.subject}
                  </span>
                  {chosen === undefined ? (
                    <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-muted-foreground">
                      {lang === "hi" ? "Not Answered" : "Skipped"}
                    </span>
                  ) : isCorrect ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 font-semibold text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" /> +{pattern.marksPerQuestion}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-0.5 font-semibold text-destructive">
                      <XCircle className="h-3.5 w-3.5" /> -{Math.round(pattern.negativeMarks * 100) / 100}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-foreground sm:text-base">
                  {pickLang(lang, q.questionHi, q.questionEn, q.questionMr)}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {opts.map((opt, oi) => {
                    const correctOpt = oi === q.correctIndex;
                    const wrongChosen = chosen === oi && !correctOpt;
                    return (
                      <div
                        key={oi}
                        className={`rounded-lg border px-3 py-2 text-xs sm:text-sm ${
                          correctOpt
                            ? "border-success bg-success/10 font-semibold text-foreground"
                            : wrongChosen
                              ? "border-destructive bg-destructive/10 text-foreground"
                              : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}. {opt}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 rounded-xl bg-secondary/50 p-3 text-xs leading-relaxed text-foreground sm:text-sm">
                  <span className="font-semibold text-primary">{pickLang(lang, "Solution: ", "Explanation: ", "स्पष्टीकरण: ")}</span>
                  {pickLang(lang, q.explanationHi, q.explanationEn, q.explanationMr)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx]!;
  const currentOpts = pickLang(lang, currentQ.optionsHi, currentQ.optionsEn, currentQ.optionsMr);
  const answeredCount = Object.keys(answers).length;
  const markedCount = Object.values(marked).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6">
      <div className="sticky top-14 z-30 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-card px-3.5 py-2.5 shadow-xs">
        <div>
          <p className="text-xs font-bold text-primary">{pattern.name}</p>
          <p className="text-[11px] text-muted-foreground">
            Q {currentIdx + 1} / {questions.length} • {currentQ.subject}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatTime(secondsLeft)}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setPaletteOpen((o) => !o)} className="h-8 gap-1 lg:hidden">
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>{answeredCount}/{questions.length}</span>
          </Button>
          <Button type="button" size="sm" onClick={handleSubmit} className="h-8 font-semibold">
            {lang === "hi" ? "Submit Test" : "Submit Test"}
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-semibold text-primary">
              {currentQ.subject} {currentQ.pyqRef ? `• ${currentQ.pyqRef}` : ""}
            </span>
            <span>
              +{pattern.marksPerQuestion} / -{Math.round(pattern.negativeMarks * 100) / 100}
            </span>
          </div>

          <h2 className="mt-4 text-base font-semibold leading-relaxed text-foreground sm:text-lg">
            {currentIdx + 1}. {pickLang(lang, currentQ.questionHi, currentQ.questionEn, currentQ.questionMr)}
          </h2>

          <div className="mt-5 space-y-2.5">
            {currentOpts.map((opt, idx) => {
              const selected = answers[currentQ.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-all ${
                    selected
                      ? "border-primary bg-primary/10 font-semibold text-foreground ring-1 ring-primary"
                      : "border-border bg-background text-foreground hover:border-primary/40"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      selected ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMarked((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
                className={marked[currentQ.id] ? "border-warning bg-warning/15 text-warning-foreground" : ""}
              >
                <Bookmark className="mr-1.5 h-3.5 w-3.5" />
                {marked[currentQ.id]
                  ? lang === "hi" ? "Marked" : "Marked"
                  : lang === "hi" ? "Mark for Review" : "Mark for Review"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setAnswers((prev) => {
                    const copy = { ...prev };
                    delete copy[currentQ.id];
                    return copy;
                  })
                }
              >
                {lang === "hi" ? "Clear" : "Clear"}
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                {lang === "hi" ? "Pichhla" : "Previous"}
              </Button>
              {currentIdx < questions.length - 1 ? (
                <Button type="button" size="sm" onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}>
                  {lang === "hi" ? "Save & Next" : "Save & Next"}
                </Button>
              ) : (
                <Button type="button" size="sm" onClick={handleSubmit}>
                  {lang === "hi" ? "Submit Paper" : "Submit Paper"}
                </Button>
              )}
            </div>
          </div>
        </div>

        <aside className={`${paletteOpen ? "block" : "hidden"} rounded-2xl border border-border bg-card p-4 lg:block`}>
          <h3 className="text-sm font-bold text-foreground">
            {lang === "hi" ? "Question Palette" : "Question Palette"}
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-success" /> {lang === "hi" ? "Answered" : "Answered"} ({answeredCount})
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-warning" /> {lang === "hi" ? "Review" : "Review"} ({markedCount})
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" /> {lang === "hi" ? "Left" : "Left"} ({questions.length - answeredCount})
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = answers[q.id] !== undefined;
              const isMarked = Boolean(marked[q.id]);
              const tone = isMarked
                ? "bg-warning text-warning-foreground"
                : isAnswered
                  ? "bg-success text-success-foreground"
                  : "bg-muted text-muted-foreground";
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(idx);
                    setPaletteOpen(false);
                  }}
                  className={`flex h-9 items-center justify-center rounded-lg text-xs font-bold transition-all ${tone} ${
                    isCurrent ? "ring-2 ring-primary ring-offset-2" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}