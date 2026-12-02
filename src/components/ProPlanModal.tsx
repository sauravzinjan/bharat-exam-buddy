import { Check, Crown, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-context";

const FEATURES_HI = [
  "Unlimited AI PYQ-Pattern Full Mock Papers (UPSC, MPSC, SSC, RRB, Police)",
  "Unlimited AI Exam Teacher Doubts + 3 Practice MCQs har topic par",
  "All-India Rank, Percentile & Kamzor Subject Deep Analytics",
  "Daily Current Affairs PDF-style Notes & Ad-Free CBT Mode",
];

const FEATURES_EN = [
  "Unlimited AI PYQ-Pattern Full Mock Papers (UPSC, MPSC, SSC, RRB, Police)",
  "Unlimited AI Exam Teacher Doubts + 3 Practice MCQs on every topic",
  "All-India Rank, Percentile & Weak Subject Deep Analytics",
  "Daily Current Affairs Revision Notes & Ad-Free CBT Mode",
];

export function ProPlanModal() {
  const { lang, proModalOpen, setProModalOpen, user } = useApp();
  const features = lang === "hi" ? FEATURES_HI : FEATURES_EN;

  function handleUpgrade() {
    toast.success(
      lang === "hi"
        ? user
          ? "Pro Plan (₹99/mahina) request note kar li gayi hai! Payment gateway jaldi connect hoga."
          : "Pro Plan lene ke liye pehle Login karein."
        : user
          ? "Pro Plan (₹99/month) selected! Payment checkout will be connected shortly."
          : "Please sign in first to activate Pro Plan."
    );
    setProModalOpen(false);
  }

  return (
    <Dialog open={proModalOpen} onOpenChange={setProModalOpen}>
      <DialogContent className="sm:max-w-md border-primary/20">
        <DialogHeader>
          <div className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Crown className="h-3.5 w-3.5" />
            SZ TestGuru AI Pro
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight">
            {lang === "hi" ? "Sarkari Exam Taiyari, Bina Rukawat" : "Crack Govt Exams Faster"}
          </DialogTitle>
          <DialogDescription>
            {lang === "hi"
              ? "Sirf ₹99/mahina mein unlimited AI PYQ mock papers aur personal AI Teacher paayein."
              : "Unlock unlimited AI PYQ mock papers and personal AI Exam Teacher for ₹99/month."}
          </DialogDescription>
        </DialogHeader>

        <div className="my-2 rounded-xl border border-primary/20 bg-secondary/50 p-4">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-primary">₹99</span>
            <span className="text-sm text-muted-foreground">
              / {lang === "hi" ? "mahina" : "month"}
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {features.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <Button size="lg" className="w-full font-semibold" onClick={handleUpgrade}>
            {lang === "hi" ? "Pro Plan Shuru Karein — ₹99/mahina" : "Start Pro Plan — ₹99/month"}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-success" />
            {lang === "hi" ? "Kabhi bhi cancel karein • UPI / Card supported" : "Cancel anytime • UPI / Card supported"}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}