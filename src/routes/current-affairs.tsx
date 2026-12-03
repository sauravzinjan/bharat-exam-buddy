import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, MessageSquareText } from "lucide-react";
import { CURRENT_AFFAIRS, pickLang } from "@/lib/exam-data";
import { useApp } from "@/lib/app-context";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/current-affairs")({
  head: () => ({
    meta: [
      { title: "Aaj ka Current Affairs — SZ TestGuru AI" },
      { name: "description", content: "UPSC, MPSC, SSC aur Police Bharti ke liye daily current affairs notes Hindi aur English mein." },
      { property: "og:title", content: "Aaj ka Current Affairs — SZ TestGuru AI" },
      { property: "og:description", content: "Daily current affairs for Indian government exams." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CurrentAffairsPage,
});

function CurrentAffairsPage() {
  const { lang } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
        {pickLang(lang, "Aaj ka Current Affairs", "Today's Current Affairs", "आजच्या चालू घडामोडी")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {pickLang(
          lang,
          "Exam-focused daily current affairs points UPSC, MPSC, SSC aur Railway ke liye.",
          "Exam-focused daily current affairs briefs for UPSC, MPSC, SSC, and Railways.",
          "UPSC, MPSC, SSC, रेल्वे आणि पोलीस भरतीसाठी रोजच्या महत्त्वाच्या चालू घडामोडी."
        )}
      </p>

      <div className="mt-6 space-y-4">
        {CURRENT_AFFAIRS.map((item) => {
          const points = pickLang(lang, item.pointsHi, item.pointsEn, item.pointsMr);
          return (
            <article key={item.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
                  {item.tag} • {item.subject}
                </span>
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" /> {item.date}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-foreground">
                {pickLang(lang, item.titleHi, item.titleEn, item.titleMr)}
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                {points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
              <div className="mt-4">
                <Link to="/chat">
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
                    <MessageSquareText className="h-3.5 w-3.5 text-primary" />
                    {pickLang(lang, "AI Teacher se Detail Samjhein", "Ask AI Teacher for 3 MCQs", "AI शिक्षकांकडून सविस्तर समजा")}
                  </Button>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}