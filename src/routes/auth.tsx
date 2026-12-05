import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Camera, LogOut, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-context";
import { EXAM_CATALOG } from "@/lib/exam-catalog";
import { pickLang } from "@/lib/exam-data";
import { AuthGateCard } from "@/components/AuthGateCard";
import { StudentAvatar } from "@/components/StudentAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Login & Student Profile — SZ TestGuru AI" },
      { name: "description", content: "Apne SZ TestGuru AI account mein login karein aur apni chat history aur exam progress save rakhein." },
      { property: "og:title", content: "Login & Student Profile — SZ TestGuru AI" },
      { property: "og:description", content: "Sign in to save your AI Teacher chats and exam progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { lang, user, profile, refreshProfile, signOut } = useApp();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [targetExam, setTargetExam] = useState(profile?.target_exam ?? EXAM_CATALOG[0]!.nameEn);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error(pickLang(lang, "Sirf 5MB se chhoti image upload karein.", "Upload an image under 5MB.", "5MB पेक्षा लहान फोटो निवडा."));
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (uploadError) {
      setUploading(false);
      toast.error(uploadError.message);
      return;
    }
    const { error: dbError } = await supabase
      .from("profiles")
      .upsert({ id: user.id, avatar_url: path, full_name: fullName.trim() || profile?.full_name || "", updated_at: new Date().toISOString() });
    setUploading(false);
    if (dbError) {
      toast.error(dbError.message);
    } else {
      await refreshProfile();
      toast.success(pickLang(lang, "Profile photo update ho gayi!", "Profile photo updated!", "प्रोफाइल फोटो अपडेट झाली!"));
    }
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, full_name: fullName.trim(), target_exam: targetExam, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) {
      toast.error(error.message);
    } else {
      await refreshProfile();
      toast.success(pickLang(lang, "Profile update ho gaya!", "Profile updated!", "प्रोफाइल अपडेट झाले!"));
    }
  }

  if (!user) {
    return <AuthGateCard onAuthenticated={() => navigate({ to: "/" })} />;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <StudentAvatar name={profile?.full_name || user.email} avatarUrl={profile?.avatar_url} size="lg" />
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              aria-label="Upload profile photo"
              className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-background bg-primary text-primary-foreground shadow"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {pickLang(lang, "Student Profile", "Student Profile", "विद्यार्थी प्रोफाइल")}
            </h1>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="profile-name">{pickLang(lang, "Aapka Naam", "Full Name", "तुमचे नाव")}</Label>
            <Input
              id="profile-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={pickLang(lang, "Jaise: Rahul Sharma", "e.g. Rahul Sharma", "उदा. राहुल शर्मा")}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="profile-exam">{pickLang(lang, "Target Sarkari Exam", "Target Exam", "लक्ष्य परीक्षा")}</Label>
            <select
              id="profile-exam"
              value={targetExam}
              onChange={(e) => setTargetExam(e.target.value)}
              className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            >
              {EXAM_CATALOG.map((ex) => (
                <option key={ex.slug} value={ex.nameEn}>
                  {ex.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={busy} className="flex-1 gap-1.5">
              <Save className="h-4 w-4" />
              {pickLang(lang, "Profile Save Karein", "Save Profile", "प्रोफाइल सेव्ह करा")}
            </Button>
            <Button type="button" variant="outline" onClick={signOut} className="gap-1.5">
              <LogOut className="h-4 w-4" />
              {pickLang(lang, "Logout", "Sign Out", "लॉगआउट")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}