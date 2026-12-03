import { Check, Crown, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-context";
import { pickLang } from "@/lib/exam-data";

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

const FEATURES_MR = [
  "अमर्यादित AI PYQ-पॅटर्न फुल मॉक पेपर (UPSC, MPSC, SSC, RRB, पोलीस भरती)",
  "अमर्यादित AI शिक्षक शंका निरसन + फोटो अपलोड सोल्यूशन आणि 3 सराव प्रश्न",
  "ऑल-इंडिया रँक, पर्सेंटाईल आणि कमकुवत विषय विश्लेषण",
  "दैनिक चालू घडामोडी नोट्स आणि जाहिरातमुक्त CBT परीक्षा अनुभव",
];

export function ProPlanModal() {
  const { lang, proModalOpen, setProModalOpen, user } = useApp();
  const features = pickLang(lang, FEATURES_HI, FEATURES_EN, FEATURES_MR);

  function handleUpgrade() {
    toast.success(
      pickLang(
        lang,
        user
          ? "Pro Plan (₹99/mahina) request note kar li gayi hai! Payment gateway jaldi connect hoga."
          : "Pro Plan lene ke liye pehle Login karein.",
        user
          ? "Pro Plan (₹99/month) selected! Payment checkout will be connected shortly."
          : "Please sign in first to activate Pro Plan.",
        user
          ? "Pro प्लॅन (₹99/महिना) विनंती नोंदवली आहे! पेमेंट गेटवे लवकरच जोडले जाईल."
          : "Pro प्लॅन घेण्यासाठी कृपया आधी लॉगिन करा."
      )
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
            {pickLang(lang, "Sarkari Exam Taiyari, Bina Rukawat", "Crack Govt Exams Faster", "सरकारी परीक्षा तयारी, विना अडथळा")}
          </DialogTitle>
          <DialogDescription>
            {pickLang(
              lang,
              "Sirf ₹99/mahina mein unlimited AI PYQ mock papers aur personal AI Teacher paayein.",
              "Unlock unlimited AI PYQ mock papers and personal AI Exam Teacher for ₹99/month.",
              "फक्त ₹99/महिन्यात अमर्यादित AI PYQ मॉक पेपर आणि वैयक्तिक AI शिक्षक मिळवा."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="my-2 rounded-xl border border-primary/20 bg-secondary/50 p-4">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-primary">₹99</span>
            <span className="text-sm text-muted-foreground">
              / {pickLang(lang, "mahina", "month", "महिना")}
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
            {pickLang(lang, "Pro Plan Shuru Karein — ₹99/mahina", "Start Pro Plan — ₹99/month", "Pro प्लॅन सुरू करा — ₹99/महिना")}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-success" />
            {pickLang(lang, "Kabhi bhi cancel karein • UPI / Card supported", "Cancel anytime • UPI / Card supported", "कधीही रद्द करा • UPI / कार्ड उपलब्ध")}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}