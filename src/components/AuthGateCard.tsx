import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useApp } from "@/lib/app-context";
import { EXAM_CATALOG } from "@/lib/exam-catalog";
import { pickLang } from "@/lib/exam-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import szLogoAsset from "@/assets/sz-logo-circular.png.asset.json";

interface AuthGateCardProps {
  onAuthenticated?: () => void;
}

export function AuthGateCard({ onAuthenticated }: AuthGateCardProps) {
  const { lang, setLang, refreshProfile } = useApp();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [targetExam, setTargetExam] = useState(EXAM_CATALOG[0]!.nameEn);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handlePhotoPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error(pickLang(lang, "Sirf 5MB se chhoti image upload karein.", "Please upload an image under 5MB.", "कृपया 5MB पेक्षा लहान फोटो निवडा."));
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  }

  async function uploadProfilePhoto(userId: string, file: File): Promise<string | null> {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${userId}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) return null;
    return path;
  }

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success(pickLang(lang, "Password reset link email par bheja gaya hai.", "Password reset link sent to your email.", "पासवर्ड रीसेट लिंक तुमच्या ईमेलवर पाठवली आहे."));
        setMode("login");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName.trim(), target_exam: targetExam },
          },
        });
        if (error) throw error;
        if (data.session && data.user) {
          let avatarPath: string | null = null;
          if (photoFile) {
            avatarPath = await uploadProfilePhoto(data.user.id, photoFile);
          }
          await supabase.from("profiles").upsert({
            id: data.user.id,
            full_name: fullName.trim(),
            target_exam: targetExam,
            ...(avatarPath ? { avatar_url: avatarPath } : {}),
            updated_at: new Date().toISOString(),
          });
          await refreshProfile();
          toast.success(pickLang(lang, "Swagat hai! Account ban gaya.", "Welcome! Account created.", "स्वागत आहे! खाते तयार झाले."));
          onAuthenticated?.();
        } else {
          toast.success(pickLang(lang, "Confirmation link email par bheja hai—verify karke login karein.", "Check your email to confirm your account before signing in.", "खाते सत्यापित करण्यासाठी ईमेलवरील लिंकवर क्लिक करा."));
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        toast.success(pickLang(lang, "Safaltapoorvak login ho gaya!", "Signed in successfully!", "यशस्वीरित्या लॉगिन झाले!"));
        onAuthenticated?.();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(provider: "google" | "lovable") {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) {
        toast.error(result.error.message || "Sign-in failed");
        return;
      }
      if (!result.redirected) onAuthenticated?.();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-8">
      <div className="mb-4 flex items-center gap-1 rounded-full border border-border bg-card p-1 text-xs font-semibold">
        {(
          [
            { code: "hi", label: "हिंदी" },
            { code: "mr", label: "मराठी" },
            { code: "en", label: "English" },
          ] as const
        ).map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            className={`rounded-full px-3 py-1 transition-colors ${lang === item.code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <img
        src={szLogoAsset.url}
        alt="SZ TestGuru AI"
        width={128}
        height={128}
        className="mb-5 h-28 w-28 rounded-full border-2 border-primary/70 object-cover shadow-lg sm:h-32 sm:w-32"
      />

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-foreground">
            {mode === "login"
              ? pickLang(lang, "Login Karein", "Sign In", "लॉगिन करा")
              : mode === "signup"
                ? pickLang(lang, "Naya Registration", "Create Account", "नवीन नोंदणी")
                : pickLang(lang, "Password Reset", "Reset Password", "पासवर्ड रीसेट")}
          </h1>
          <span className="rounded-full border border-primary/50 bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            100% Free
          </span>
        </div>

        {mode !== "forgot" && (
          <div className="space-y-2.5">
            <Button type="button" variant="outline" disabled={busy} onClick={() => handleOAuth("google")} className="w-full justify-center gap-2.5">
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-[18px] w-[18px]">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              <span>{pickLang(lang, "Google se Continue Karein", "Continue with Google", "Google ने सुरू करा")}</span>
            </Button>

            <Button type="button" variant="outline" disabled={busy} onClick={() => handleOAuth("lovable")} className="w-full justify-center gap-2.5">
              <LovableMark className="h-[18px] w-[18px]" />
              <span>{pickLang(lang, "Lovable se Continue Karein", "Continue with Lovable", "Lovable ने सुरू करा")}</span>
            </Button>

            <div className="relative py-2 text-center text-xs text-muted-foreground">
              <span className="bg-card px-2">{pickLang(lang, "ya Email se", "or with email", "किंवा ईमेलने")}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-3">
          {mode === "signup" && (
            <>
              <div className="flex items-center gap-3">
                <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoPick} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/60 bg-secondary text-primary"
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <Camera className="h-5 w-5" />
                  )}
                </button>
                <div className="flex-1">
                  <p className="text-xs font-medium text-foreground">
                    {pickLang(lang, "Profile Photo (Optional)", "Profile Photo (Optional)", "प्रोफाइल फोटो (ऐच्छिक)")}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {pickLang(lang, "Photo na hone par naam ka gold avatar dikhega.", "Gold initial avatar is used if skipped.", "फोटो नसेल तर नावाचे गोल्ड अवतार दिसेल.")}
                  </p>
                </div>
              </div>
              <div>
                <Label htmlFor="gate-name">{pickLang(lang, "Aapka Naam", "Full Name", "तुमचे नाव")}</Label>
                <Input id="gate-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="gate-exam">{pickLang(lang, "Target Exam", "Target Exam", "लक्ष्य परीक्षा")}</Label>
                <select
                  id="gate-exam"
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                >
                  {EXAM_CATALOG.map((ex) => (
                    <option key={ex.slug} value={ex.nameEn}>
                      {ex.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <Label htmlFor="gate-email">Email</Label>
            <Input id="gate-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
          </div>

          {mode !== "forgot" && (
            <div>
              <Label htmlFor="gate-pass">Password</Label>
              <Input id="gate-pass" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1" />
            </div>
          )}

          <Button type="submit" disabled={busy} className="w-full font-semibold">
            {mode === "login"
              ? pickLang(lang, "Login Karein (Remember Me)", "Sign In (Remember Me)", "लॉगिन करा")
              : mode === "signup"
                ? pickLang(lang, "Register Karein", "Create Account", "नोंदणी करा")
                : pickLang(lang, "Reset Link Bhejein", "Send Reset Link", "रीसेट लिंक पाठवा")}
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          {mode === "login" ? (
            <>
              <button type="button" onClick={() => setMode("signup")} className="font-semibold text-primary hover:underline">
                {pickLang(lang, "Naya account banayein", "Create an account", "नवीन खाते तयार करा")}
              </button>
              <button type="button" onClick={() => setMode("forgot")} className="hover:underline">
                {pickLang(lang, "Password bhool gaye?", "Forgot password?", "पासवर्ड विसरलात?")}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setMode("login")} className="font-semibold text-primary hover:underline">
              {pickLang(lang, "Wapas Login par jayein", "Back to Sign In", "लॉगिनवर परत जा")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}