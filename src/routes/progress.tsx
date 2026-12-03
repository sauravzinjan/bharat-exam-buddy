import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, BookOpenCheck, MessageSquareText, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { readLocalAttempts, useApp, type LocalExamAttempt } from "@/lib/app-context";
import { pickLang } from "@/lib/exam-data";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Student Progress — SZ TestGuru AI" },
      { name: "description", content: "Apne mock papers, quick quizzes, average score aur kamzor subjects ko track karein." },
      { property: "og:title", content: "Student Progress — SZ TestGuru AI" },
      { property: "og:description", content: "Track completed mock papers, average scores, and weak subjects." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { lang, user } = useApp();
  const [attempts, setAttempts] = useState<LocalExamAttempt[]>([]);

  useEffect(() => {
    if (user?.id) {
      supabase
        .from("exam_attempts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setAttempts(
              data.map((row) => ({
                id: row.id,
                exam_code: row.exam_code,
                exam_name: row.exam_name,
                mode: row.mode === "quick_quiz" ? "quick_quiz" : "full_mock",
                total_questions: row.total_questions,
                correct_count: row.correct_count,
                wrong_count: row.wrong_count,
                unanswered_count: row.unanswered_count,
                score: Number(row.score),
                max_marks: Number(row.max_marks),
                percentile: Number(row.percentile),
                time_taken_seconds: row.time_taken_seconds,
                subject_breakdown: (row.subject_breakdown as LocalExamAttempt["subject_breakdown"]) ?? {},
                created_at: row.created_at,
              }))
            );
          } else {
            setAttempts(readLocalAttempts());
          }
        });
    } else {
      setAttempts(readLocalAttempts());
    }
  }, [user]);

  const stats = useMemo(() => {
    const fullMocks = attempts.filter((a) => a.mode === "full_mock").length;
    const quizzes = attempts.filter((a) => a.mode === "quick_quiz").length;
    const avgPct =
      attempts.length > 0
        ? Math.round(
            attempts.reduce((acc, a) => acc + (a.max_marks > 0 ? (a.score / a.max_marks) * 100 : 0), 0) /
              attempts.length
          )
        : 0;

    const subjectTotals: Record<string, { total: number; correct: number }> = {};
    for (const a of attempts) {
      for (const [subj, val] of Object.entries(a.subject_breakdown ?? {})) {
        const cur = subjectTotals[subj] ?? { total: 0, correct: 0 };
        cur.total += val.total;
        cur.correct += val.correct;
        subjectTotals[subj] = cur;
      }
    }

    const subjects = Object.entries(subjectTotals)
      .map(([name, v]) => ({ name, accuracy: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0, total: v.total }))
      .sort((a, b) => a.accuracy - b.accuracy);

    return { fullMocks, quizzes, avgPct, subjects };
  }, [attempts]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
        {pickLang(lang, "Student Progress Dashboard", "Student Progress Dashboard", "विद्यार्थी प्रगती डॅशबोर्ड")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {pickLang(
          lang,
          "Aapke full papers, quizzes, average score aur kamzor subjects ka poora hisab.",
          "Track your mock papers, quick quizzes, average score, and weak subjects.",
          "तुमचे फुल पेपर, क्विझ, सरासरी गुण आणि कमकुवत विषयांचा संपूर्ण तपशील."
        )}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{pickLang(lang, "Full Mock Papers", "Full Mock Papers", "फुल मॉक पेपर")}</p>
          <p className="mt-1 text-2xl font-bold text-primary">{stats.fullMocks}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{pickLang(lang, "Quick Quizzes", "Quick Quizzes", "क्विक क्विझ")}</p>
          <p className="mt-1 text-2xl font-bold text-primary">{stats.quizzes}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{pickLang(lang, "Average Score", "Average Score", "सरासरी गुण")}</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{stats.avgPct}%</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{pickLang(lang, "Sabse Kamzor Subject", "Weakest Subject", "कमकुवत विषय")}</p>
          <p className="mt-1 text-lg font-bold text-destructive">{stats.subjects[0]?.name ?? "—"}</p>
        </div>
      </div>

      {attempts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <Trophy className="mx-auto h-10 w-10 text-primary/60" />
          <h2 className="mt-3 text-lg font-bold text-foreground">
            {lang === "hi" ? "Abhi tak koi test nahi diya" : "No tests completed yet"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {lang === "hi"
              ? "Pehla Demo Mock Paper ya Quick Quiz dein aur apna score aur kamzor subject dekhein."
              : "Take your first Demo Mock Paper or Quick Quiz to unlock subject analytics."}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link to="/mock-test">
              <Button className="gap-1.5">
                <BookOpenCheck className="h-4 w-4" />
                {lang === "hi" ? "Demo Mock Test Dein" : "Start Demo Mock Test"}
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <AlertTriangle className="h-4 w-4 text-warning" />
              {lang === "hi" ? "Subject-wise Accuracy (Kamzor pehle)" : "Subject-wise Accuracy (Weakest First)"}
            </h2>
            <div className="mt-4 space-y-3">
              {stats.subjects.map((s) => (
                <div key={s.name}>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span>{s.name}</span>
                    <span className={s.accuracy < 60 ? "font-bold text-destructive" : "text-success"}>
                      {s.accuracy}% ({s.total} Qs)
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${s.accuracy < 60 ? "bg-destructive" : "bg-primary"}`}
                      style={{ width: `${Math.max(6, s.accuracy)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link to="/chat">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <MessageSquareText className="h-3.5 w-3.5 text-primary" />
                  {lang === "hi" ? "Kamzor Subject AI Teacher se Padhein" : "Revise Weak Subject with AI Teacher"}
                </Button>
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold text-foreground">
              {lang === "hi" ? "Recent Tests" : "Recent Tests"}
            </h2>
            <div className="mt-3 divide-y divide-border">
              {attempts.slice(0, 8).map((a) => (
                <div key={a.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-foreground">{a.exam_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.correct_count}/{a.total_questions} {lang === "hi" ? "Sahi" : "Correct"} • {a.percentile}%ile
                    </p>
                  </div>
                  <span className="font-bold text-primary">
                    {a.score} / {a.max_marks}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}