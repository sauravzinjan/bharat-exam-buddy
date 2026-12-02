import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenCheck,
  Crown,
  MessageSquareText,
  Newspaper,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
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
  const { lang, profile, setProModalOpen } = useApp();
  const studentName = profile?.full_name?.trim();

  const cards = [
    {
      to: "/mock-test" as const,
      icon: BookOpenCheck,
      title: lang === "hi" ? "Full-Length PYQ Mock Paper" : "Full-Length PYQ Mock Paper",
      desc:
        lang === "hi"
          ? "UPSC, MPSC, SSC, Railway & Police Bharti ka asli CBT exam timer aur negative marking ke saath."
          : "Real CBT exam simulator with live countdown timer, question palette & exact negative marking.",
      cta: lang === "hi" ? "Test Shuru Karein" : "Start Mock Test",
      accent: "bg-primary text-primary-foreground",
    },
    {
      to: "/chat" as const,
      icon: MessageSquareText,
      title: lang === "hi" ? "AI se Doubt Puchein" : "Ask AI Exam Teacher",
      desc:
        lang === "hi"
          ? "Koi bhi topic ya PYQ sawaal puchein—aasan points mein samajh aur 3 practice MCQs paayein."
          : "Ask any topic or PYQ—get simple bullet-point explanations plus 3 practice MCQs.",
      cta: lang === "hi" ? "AI Teacher se Puchein" : "Open AI Teacher",
      accent: "bg-secondary text-primary",
    },
    {
      to: "/current-affairs" as const,
      icon: Newspaper,
      title: lang === "hi" ? "Aaj ka Current Affairs" : "Today's Current Affairs",
      desc:
        lang === "hi"
          ? "UPSC, MPSC aur SSC ke liye rozana ke sabse zaroori current affairs aur Prelims revision points."
          : "Daily high-yield current affairs curated for UPSC, MPSC, SSC, and state exams.",
      cta: lang === "hi" ? "Aaj ke Notes Padhein" : "Read Today's Brief",
      accent: "bg-secondary text-primary",
    },
    {
      to: "/quick-quiz" as const,
      icon: Zap,
      title: lang === "hi" ? "Quick Quiz" : "Quick Quiz",
      desc:
        lang === "hi"
          ? "5 minute mein tez PYQ practice quiz dein aur turant score aur solution dekhein."
          : "Take a fast 5-question PYQ practice quiz with instant answers and explanations.",
      cta: lang === "hi" ? "Quiz Khelein" : "Start Quick Quiz",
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
          {lang === "hi"
            ? `Namaste${studentName ? `, ${studentName}` : ""}! Aaj kaunsa exam crack karna hai?`
            : `Welcome${studentName ? `, ${studentName}` : ""}! Ready to crack your next exam?`}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-primary-foreground/90 sm:text-base">
          {lang === "hi"
            ? "Asli CBT exam interface, PYQ pattern AI mock papers aur personal AI Exam Teacher—sab kuch aapke phone par."
            : "Authentic CBT exam interface, PYQ-pattern AI mock papers, and your personal AI Exam Teacher—built for mobile."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/mock-test">
            <Button variant="secondary" size="lg" className="font-semibold text-primary">
              {lang === "hi" ? "Instant Demo Mock Test Dein" : "Take Instant Demo Mock Test"}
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
              {lang === "hi" ? "Apni Progress Dekhein" : "View My Progress"}
            </Button>
          </Link>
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
            {lang === "hi" ? "SZ TestGuru AI Pro — Sirf ₹99/mahina" : "SZ TestGuru AI Pro — Just ₹99/month"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {lang === "hi"
              ? "Unlimited AI PYQ Mock Papers, All-India Rank analytics aur unlimited AI Doubt Solving."
              : "Unlimited AI PYQ Mock Papers, All-India Rank analytics, and unlimited AI Doubt Solving."}
          </p>
        </div>
        <Button onClick={() => setProModalOpen(true)} className="shrink-0 gap-1.5 font-semibold">
          <Crown className="h-4 w-4" />
          {lang === "hi" ? "Pro Plan Dekhein" : "View Pro Plan"}
        </Button>
      </section>
    </div>
  );
}
