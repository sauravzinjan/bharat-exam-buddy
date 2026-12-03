import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenCheck,
  Crown,
  Flame,
  MessageSquareText,
  Newspaper,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { readLocalAttempts, useApp, type LocalExamAttempt } from "@/lib/app-context";
import { calculateStudyStreak, pickLang, TOP_STUDENTS_LEADERBOARD } from "@/lib/exam-data";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SZ TestGuru AI — UPSC, MPSC, SSC, Railway & Police Bharti Taiyari" },
      { name: "description", content: "Full-Length PYQ Mock Papers, AI Exam Teacher, Daily Current Affairs aur Quick Quiz ek hi jagah." },
      { property: "og:title", content: "SZ TestGuru AI — Sarkari Exam Taiyari" },
      { property: "og:description", content: "Full-Length PYQ Mock Papers, AI Exam Teacher, Daily Current Affairs aur Quick Quiz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeDashboard,
});

function HomeDashboard() {
  const { lang, user, profile, setProModalOpen } = useApp();
  const studentName = profile?.full_name?.trim();
  const [attempts, setAttempts] = useState<LocalExamAttempt[]>([]);

  useEffect(() => {
    if (user?.id) {
      supabase
        .from("exam_attempts")
        .select("id, exam_code, exam_name, mode, total_questions, correct_count, wrong_count, unanswered_count, score, max_marks, percentile, time_taken_seconds, subject_breakdown, created_at")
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

  const streak = useMemo(() => calculateStudyStreak(attempts.map((a) => a.created_at)), [attempts]);
  const userAvgPct = useMemo(() => {
    if (attempts.length === 0) return 0;
    return Math.round(
      attempts.reduce((acc, a) => acc + (a.max_marks > 0 ? (a.score / a.max_marks) * 100 : 0), 0) / attempts.length
    );
  }, [attempts]);

  const cards = [
    {
      to: "/mock-test" as const,
      icon: BookOpenCheck,
      title: pickLang(lang, "Full-Length PYQ Mock Paper", "Full-Length PYQ Mock Paper", "फुल-लेन्थ PYQ मॉक पेपर"),
      desc: pickLang(
        lang,
        "UPSC, MPSC, SSC, Railway & Police Bharti ka asli CBT exam timer aur negative marking ke saath.",
        "Real CBT exam simulator with live countdown timer, question palette & exact negative marking.",
        "UPSC, MPSC, SSC, रेल्वे आणि पोलीस भरतीचा खरा CBT पेपर टायमर आणि निगेटिव्ह मार्किंगसह."
      ),
      cta: pickLang(lang, "Test Shuru Karein", "Start Mock Test", "टेस्ट सुरू करा"),
      accent: "bg-primary text-primary-foreground",
    },
    {
      to: "/chat" as const,
      icon: MessageSquareText,
      title: pickLang(lang, "AI se Doubt Puchein", "Ask AI Exam Teacher", "AI शिक्षकांना शंका विचारा"),
      desc: pickLang(
        lang,
        "Koi bhi topic ya PYQ sawaal puchein ya photo upload karein—aasan points mein samajh aur 3 MCQs paayein.",
        "Ask any topic, PYQ, or upload a question photo—get step-by-step explanations plus 3 practice MCQs.",
        "कोणताही विषय विचारा किंवा प्रश्नाचा फोटो अपलोड करा—सोप्या भाषेत उत्तर आणि 3 सराव प्रश्न मिळवा."
      ),
      cta: pickLang(lang, "AI Teacher se Puchein", "Open AI Teacher", "AI शिक्षक उघडा"),
      accent: "bg-secondary text-primary",
    },
    {
      to: "/current-affairs" as const,
      icon: Newspaper,
      title: pickLang(lang, "Aaj ka Current Affairs", "Today's Current Affairs", "आजच्या चालू घडामोडी"),
      desc: pickLang(
        lang,
        "UPSC, MPSC aur SSC ke liye rozana ke sabse zaroori current affairs aur Prelims revision points.",
        "Daily high-yield current affairs curated for UPSC, MPSC, SSC, and state exams.",
        "UPSC, MPSC, SSC आणि पोलीस भरतीसाठी रोजच्या महत्त्वाच्या चालू घडामोडी व उजळणी मुद्दे."
      ),
      cta: pickLang(lang, "Aaj ke Notes Padhein", "Read Today's Brief", "आजच्या नोट्स वाचा"),
      accent: "bg-secondary text-primary",
    },
    {
      to: "/quick-quiz" as const,
      icon: Zap,
      title: pickLang(lang, "Quick Quiz", "Quick Quiz", "क्विक क्विझ"),
      desc: pickLang(
        lang,
        "5 minute mein tez PYQ practice quiz dein aur turant score aur solution dekhein.",
        "Take a fast 5-question PYQ practice quiz with instant answers and explanations.",
        "5 मिनिटांत जलद PYQ सराव क्विझ द्या आणि लगेच गुण व स्पष्टीकरण पहा."
      ),
      cta: pickLang(lang, "Quiz Khelein", "Start Quick Quiz", "क्विझ खेळा"),
      accent: "bg-secondary text-primary",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <section className="rounded-2xl bg-primary px-5 py-6 text-primary-foreground sm:px-8 sm:py-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/80">
          {lang === "hi" ? "UPSC • MPSC • SSC • Railway • Police Bharti" : "UPSC • MPSC • SSC • Railway • Police Bharti"}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
          {pickLang(
            lang,
            `Namaste${studentName ? `, ${studentName}` : ""}! Aaj kaunsa exam crack karna hai?`,
            `Welcome${studentName ? `, ${studentName}` : ""}! Ready to crack your next exam?`,
            `नमस्कार${studentName ? `, ${studentName}` : ""}! आज कोणत्या परीक्षेची तयारी करायची?`
          )}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-primary-foreground/90 sm:text-base">
          {pickLang(
            lang,
            "Asli CBT exam interface, PYQ pattern AI mock papers aur personal AI Exam Teacher—sab kuch aapke phone par.",
            "Authentic CBT exam interface, PYQ-pattern AI mock papers, and your personal AI Exam Teacher—built for mobile.",
            "खरा CBT परीक्षा अनुभव, PYQ पॅटर्न AI मॉक पेपर आणि तुमचे वैयक्तिक AI शिक्षक—सर्व काही तुमच्या फोनवर."
          )}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/mock-test">
            <Button variant="secondary" size="lg" className="font-semibold text-primary">
              {pickLang(lang, "Instant Demo Mock Test Dein", "Take Instant Demo Mock Test", "तात्काळ डेमो मॉक टेस्ट द्या")}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/progress">
            <Button
              variant="outline"
              size="lg"
              className="border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground"
            >
              <TrendingUp className="mr-1.5 h-4 w-4" />
              {pickLang(lang, "Apni Progress Dekhein", "View My Progress", "माझी प्रगती पहा")}
            </Button>
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                <Flame className="h-4 w-4 text-warning" />
                {pickLang(lang, "Daily Study Streak", "Daily Study Streak", "दैनिक अभ्यास स्ट्रीक")}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-foreground">🔥 {streak.currentStreak}</span>
                <span className="text-sm font-medium text-muted-foreground">
                  {pickLang(lang, "din lagatar", "days in a row", "दिवस सलग")}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {streak.activeToday
                  ? pickLang(
                      lang,
                      "Shaandar! Aaj ka practice goal poora ho gaya hai.",
                      "Awesome! You completed today's practice goal.",
                      "छान! आजचे सराव उद्दिष्ट पूर्ण झाले आहे."
                    )
                  : pickLang(
                      lang,
                      "Aaj 1 Quick Quiz ya Mock Test dekar apni streak zinda rakhein!",
                      "Complete 1 Quick Quiz or Mock Test today to keep your streak alive!",
                      "आज 1 क्विक क्विझ किंवा मॉक टेस्ट देऊन तुमची स्ट्रीक सुरू ठेवा!"
                    )}
              </p>
            </div>
            <Link to="/quick-quiz">
              <Button size="sm" variant="secondary" className="shrink-0 text-xs font-semibold text-primary">
                {pickLang(lang, "Aaj Practice Karein", "Practice Now", "सराव सुरू करा")}
              </Button>
            </Link>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-secondary/40 px-3.5 py-2.5">
            <span className="text-xs font-medium text-muted-foreground">
              {pickLang(lang, "Pichhle 7 Din", "Last 7 Days", "मागील 7 दिवस")}
            </span>
            <div className="flex items-center gap-1.5">
              {streak.last7Days.map((active, i) => (
                <span
                  key={i}
                  className={`h-3.5 w-3.5 rounded-full ${active ? "bg-primary" : "bg-border"}`}
                  title={active ? "Practiced" : "No practice"}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground sm:text-base">
              <Trophy className="h-4 w-4 text-primary" />
              {pickLang(lang, "Top Students Leaderboard", "Top Students Leaderboard", "टॉप विद्यार्थी लीडरबोर्ड")}
            </h2>
            <span className="text-[11px] font-medium text-muted-foreground">
              {pickLang(lang, "Is Hafte", "This Week", "या आठवड्यात")}
            </span>
          </div>

          <div className="mt-3 divide-y divide-border">
            {TOP_STUDENTS_LEADERBOARD.map((entry) => (
              <div key={entry.rank} className="flex items-center justify-between py-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      entry.rank === 1
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-primary"
                    }`}
                  >
                    #{entry.rank}
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{entry.name}</p>
                    <p className="text-[11px] text-muted-foreground">{entry.exam}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{entry.avgScorePct}%</p>
                  <p className="text-[11px] text-muted-foreground">🔥 {entry.streakDays}d</p>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between rounded-lg bg-secondary/50 px-2.5 py-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                  {pickLang(lang, "Aap", "You", "तुम्ही")}
                </span>
                <div>
                  <p className="font-semibold text-foreground">{studentName || pickLang(lang, "Aapka Score", "Your Score", "तुमचे गुण")}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {attempts.length} {pickLang(lang, "Tests poore", "Tests done", "टेस्ट पूर्ण")}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">{userAvgPct}%</p>
                <p className="text-[11px] text-muted-foreground">🔥 {streak.currentStreak}d</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-sm sm:p-6"
            >
              <div>
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-foreground group-hover:text-primary sm:text-xl">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{card.desc}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                <span>{card.cta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </section>

      <section className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/20 bg-secondary/50 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h3 className="text-base font-bold text-foreground sm:text-lg">
            {pickLang(
              lang,
              "SZ TestGuru AI Pro — Sirf ₹99/mahina",
              "SZ TestGuru AI Pro — Just ₹99/month",
              "SZ TestGuru AI Pro — फक्त ₹99/महिना"
            )}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {pickLang(
              lang,
              "Unlimited AI PYQ Mock Papers, All-India Rank analytics aur unlimited AI Doubt Solving.",
              "Unlimited AI PYQ Mock Papers, All-India Rank analytics, and unlimited AI Doubt Solving.",
              "अमर्यादित AI PYQ मॉक पेपर, ऑल-इंडिया रँक विश्लेषण आणि अमर्यादित AI शंका निरसन."
            )}
          </p>
        </div>
        <Button onClick={() => setProModalOpen(true)} className="shrink-0 gap-1.5 font-semibold">
          <Crown className="h-4 w-4" />
          {pickLang(lang, "Pro Plan Dekhein", "View Pro Plan", "Pro प्लॅन पहा")}
        </Button>
      </section>
    </div>
  );
}
