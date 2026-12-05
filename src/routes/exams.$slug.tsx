import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, BookOpen, Calendar, Camera, Clock, FileCheck2, Play, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/app-context";
import { EXAM_CATALOG, getExamBySlug, getTodayDisplayDate } from "@/lib/exam-catalog";
import { pickLang } from "@/lib/exam-data";
import { evaluateMainsAnswerFn } from "@/lib/ai.functions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/exams/$slug")({
  head: ({ params }) => {
    const exam = getExamBySlug(params.slug);
    return {
      meta: [
        { title: `${exam.nameEn} Daily Mock Tests & Toppers — SZ TestGuru AI` },
        { name: "description", content: `${exam.nameEn} ke rozana 10 full-length PYQ mock tests, exact pattern, aur Last 5 Years Toppers.` },
        { property: "og:title", content: `${exam.nameEn} — SZ TestGuru AI` },
        { property: "og:description", content: exam.subtitleEn },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: ExamDetailPage,
});

const UPSC_MAINS_QUESTIONS = [
  "Discuss the role of the Finance Commission in strengthening cooperative federalism in India. (150 words, 12.5 Marks)",
  "Examine how judicial review balances parliamentary sovereignty under the Indian Constitution. (150 words, 12.5 Marks)",
  "Evaluate the impact of Digital Public Infrastructure (UPI, ONDC, DigiLocker) on financial inclusion. (150 words, 12.5 Marks)",
  "Explain the significance of the 73rd Constitutional Amendment in empowering Panchayati Raj Institutions. (150 words, 12.5 Marks)",
  "Analyze the challenges of groundwater depletion in India and suggest sustainable policy measures. (150 words, 12.5 Marks)",
];

function ExamDetailPage() {
  const { slug } = Route.useParams();
  const { lang } = useApp();
  const exam = getExamBySlug(slug);
  const [activeStageCode, setActiveStageCode] = useState(exam.stages[0]!.code);
  const activeStage = exam.stages.find((s) => s.code === activeStageCode) ?? exam.stages[0]!;
  const todayDisplay = getTodayDisplayDate(lang);

  // Mains practice state
  const evaluateMains = useServerFn(evaluateMainsAnswerFn);
  const [mainsIndex, setMainsIndex] = useState(0);
  const [mainsAnswer, setMainsAnswer] = useState("");
  const [mainsImage, setMainsImage] = useState<string | null>(null);
  const [mainsFeedback, setMainsFeedback] = useState<string | null>(null);
  const [mainsBusy, setMainsBusy] = useState(false);
  const mainsFileRef = useRef<HTMLInputElement>(null);

  function handleMainsPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error(pickLang(lang, "5MB se chhoti photo upload karein.", "Upload an image under 5MB.", "5MB पेक्षा लहान फोटो निवडा."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setMainsImage(String(reader.result));
    reader.readAsDataURL(file);
  }

  async function handleMainsEvaluate() {
    if (!mainsAnswer.trim() && !mainsImage) {
      toast.error(pickLang(lang, "Pehle answer likhein ya photo upload karein.", "Write your answer or upload a photo first.", "प्रथम उत्तर लिहा किंवा फोटो अपलोड करा."));
      return;
    }
    setMainsBusy(true);
    setMainsFeedback(null);
    try {
      const res = await evaluateMains({
        data: {
          question: UPSC_MAINS_QUESTIONS[mainsIndex % UPSC_MAINS_QUESTIONS.length]!,
          answerText: mainsAnswer.trim(),
          ...(mainsImage ? { imageDataUrl: mainsImage } : {}),
          lang,
        },
      });
      setMainsFeedback(res.feedback);
    } catch {
      toast.error(pickLang(lang, "Answer check karne mein dikkat aayi.", "Could not evaluate answer.", "उत्तर तपासताना त्रुटी आली."));
    } finally {
      setMainsBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-5 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {pickLang(lang, "Sabhi Exams", "All Exams", "सर्व परीक्षा")}
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/50 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Calendar className="h-3.5 w-3.5" />
          {todayDisplay}
        </span>
      </div>

      <section className="rounded-2xl border border-primary/40 bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border border-primary/50 bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              {exam.tag}
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-foreground sm:text-3xl">
              {pickLang(lang, exam.nameHi, exam.nameEn, exam.nameMr)}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {pickLang(lang, exam.subtitleHi, exam.subtitleEn, exam.subtitleMr)}
            </p>
          </div>
          <div className="rounded-xl border border-primary/40 bg-secondary/60 px-4 py-2.5 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
              {pickLang(lang, "Target Safe Score", "Target Safe Score", "लक्ष्य सुरक्षित गुण")}
            </p>
            <p className="mt-0.5 text-sm font-bold text-foreground">{exam.targetScore}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {exam.stages.map((stage) => (
            <button
              key={stage.code}
              type="button"
              onClick={() => setActiveStageCode(stage.code)}
              className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeStage.code === stage.code
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {pickLang(lang, stage.labelHi, stage.labelEn, stage.labelMr)}
            </button>
          ))}
        </div>
      </section>

      {/* Last 5 Years Toppers & Target Marks */}
      <section className="rounded-2xl border border-primary/50 bg-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          <h2 className="text-base font-bold text-primary sm:text-lg">
            {pickLang(
              lang,
              "Last 5 Years Toppers & Target Marks",
              "Last 5 Years Toppers & Target Marks",
              "मागील 5 वर्षांचे टॉपर्स व लक्ष्य गुण"
            )}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {exam.toppers.map((t) => (
            <div key={t.year} className="rounded-xl border border-border bg-background/70 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-primary">{t.year}</span>
                <span className="text-muted-foreground">{t.cutoff}</span>
              </div>
              <p className="mt-1 truncate text-sm font-semibold text-foreground">{t.name}</p>
              <p className="mt-0.5 text-xs font-medium text-primary/90">{t.marks}</p>
            </div>
          ))}
        </div>
      </section>

      {activeStage.type === "mains" ? (
        <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-foreground">
              {pickLang(lang, "UPSC Mains Answer Writing (20 Qs, 250 Marks, 3 Hours)", "UPSC Mains Answer Writing (20 Qs, 250 Marks, 3 Hours)", "UPSC मुख्य उत्तर लेखन (20 प्रश्न, 250 गुण, 3 तास)")}
            </h2>
            <div className="flex items-center gap-2 text-xs text-primary">
              <Clock className="h-4 w-4" />
              <span>180 Min • 12.5 Marks / Q</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 20 }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setMainsIndex(i);
                  setMainsFeedback(null);
                }}
                className={`h-8 w-8 rounded-lg border text-xs font-semibold ${
                  mainsIndex === i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-primary/40 bg-background p-4">
            <p className="text-xs font-semibold text-primary">Question {mainsIndex + 1} of 20</p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {UPSC_MAINS_QUESTIONS[mainsIndex % UPSC_MAINS_QUESTIONS.length]}
            </p>
          </div>
          <Textarea
            rows={6}
            value={mainsAnswer}
            onChange={(e) => setMainsAnswer(e.target.value)}
            placeholder={pickLang(lang, "Apna Mains answer yahan likhein ya niche handwritten photo upload karein...", "Type your Mains answer here or upload a handwritten sheet photo below...", "तुमचे मुख्य उत्तर येथे लिहा किंवा खाली फोटो अपलोड करा...")}
          />
          <div className="flex flex-wrap items-center gap-3">
            <input ref={mainsFileRef} type="file" accept="image/*" onChange={handleMainsPhoto} className="hidden" />
            <Button type="button" variant="outline" onClick={() => mainsFileRef.current?.click()} className="gap-2">
              <Camera className="h-4 w-4" />
              {pickLang(lang, "Handwritten Photo Upload", "Upload Answer Photo", "उत्तर फोटो अपलोड करा")}
            </Button>
            <Button type="button" disabled={mainsBusy} onClick={handleMainsEvaluate} className="gap-2 font-semibold">
              <FileCheck2 className="h-4 w-4" />
              {mainsBusy ? pickLang(lang, "AI Check Kar Raha Hai...", "Evaluating...", "तपासत आहे...") : pickLang(lang, "AI se Answer Check Karwayein", "Check Answer with AI", "AI कडून उत्तर तपासा")}
            </Button>
          </div>
          {mainsImage && (
            <img src={mainsImage} alt="Uploaded answer" className="max-h-48 rounded-xl border border-border object-contain" />
          )}
          {mainsFeedback && (
            <div className="whitespace-pre-wrap rounded-xl border border-primary/50 bg-secondary/40 p-4 text-sm text-foreground">
              {mainsFeedback}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {pickLang(
                  lang,
                  `Aaj ke 10 Full-Length Mock Tests (${todayDisplay})`,
                  `Today's 10 Full-Length Mock Tests (${todayDisplay})`,
                  `आजचे 10 पूर्ण लांबीचे मॉक टेस्ट (${todayDisplay})`
                )}
              </h2>
              <p className="text-xs text-muted-foreground">
                {activeStage.totalQuestions} Qs • {activeStage.maxMarks} Marks • {activeStage.durationMinutes} Min • {activeStage.negativeLabel}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              {pickLang(lang, "Roz Auto-Update", "Daily Auto-Updated", "दररोज ऑटो-अपडेट")}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 10 }, (_, idx) => {
              const testNum = idx + 1;
              return (
                <div key={testNum} className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/70">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">
                        Mock Test {testNum}
                      </span>
                      <BookOpen className="h-4 w-4 text-primary/70" />
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-foreground">
                      {activeStage.totalQuestions} Qs • {activeStage.maxMarks} Marks
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {activeStage.durationMinutes} Min • {activeStage.negativeLabel}
                    </p>
                  </div>
                  <Link
                    to="/mock-test"
                    search={{ exam: exam.slug, stage: activeStage.code, test: testNum }}
                    className="mt-4"
                  >
                    <Button size="sm" className="w-full gap-1.5 font-semibold">
                      <Play className="h-3.5 w-3.5" />
                      {pickLang(lang, "Test Shuru Karein", "Start Test", "टेस्ट सुरू करा")}
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="flex flex-wrap gap-2 pt-2">
        {EXAM_CATALOG.filter((e) => e.slug !== exam.slug).map((other) => (
          <Link
            key={other.slug}
            to="/exams/$slug"
            params={{ slug: other.slug }}
            className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary/60 hover:text-primary"
          >
            {other.nameEn}
          </Link>
        ))}
      </div>
    </div>
  );
}