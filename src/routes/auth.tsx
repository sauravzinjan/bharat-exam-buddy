import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut, Save, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useApp } from "@/lib/app-context";
import { EXAM_PATTERNS } from "@/lib/exam-data";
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
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [targetExam, setTargetExam] = useState(profile?.target_exam ?? "UPSC Prelims");
  const [busy, setBusy] = useState(false);

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success(
          lang === "hi"
            ? "Password reset link aapke email par bhej diya gaya hai."
            : "Password reset link sent to your email."
        );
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
        if (data.session) {
          toast.success(lang === "hi" ? "Account ban gaya!" : "Account created!");
          navigate({ to: "/" });
        } else {
          toast.success(
            lang === "hi"
              ? "Confirmation link email par bheja hai—verify karke login karein."
              : "Check your email to confirm your account before signing in."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        toast.success(lang === "hi" ? "Safaltapoorvak login ho gaya!" : "Signed in successfully!");
        navigate({ to: "/" });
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
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(result.error.message || "Sign-in failed");
        return;
      }
      if (!result.redirected) {
        navigate({ to: "/" });
      }
    } finally {
      setBusy(false);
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
      toast.success(lang === "hi" ? "Profile update ho gaya!" : "Profile updated!");
    }
  }

  if (user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{lang === "hi" ? "Student Profile" : "Student Profile"}</h1>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="profile-name">{lang === "hi" ? "Aapka Naam" : "Full Name"}</Label>
              <Input
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={lang === "hi" ? "Jaise: Rahul Sharma" : "e.g. Rahul Sharma"}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="profile-exam">{lang === "hi" ? "Target Sarkari Exam" : "Target Exam"}</Label>
              <select
                id="profile-exam"
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {EXAM_PATTERNS.map((ex) => (
                  <option key={ex.code} value={ex.name}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={busy} className="flex-1 gap-1.5">
                <Save className="h-4 w-4" />
                {lang === "hi" ? "Profile Save Karein" : "Save Profile"}
              </Button>
              <Button type="button" variant="outline" onClick={signOut} className="gap-1.5">
                <LogOut className="h-4 w-4" />
                {lang === "hi" ? "Logout" : "Sign Out"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h1 className="text-2xl font-bold text-foreground">
          {mode === "login"
            ? lang === "hi" ? "SZ TestGuru AI Login" : "Sign in to SZ TestGuru AI"
            : mode === "signup"
              ? lang === "hi" ? "Naya Student Account Banayein" : "Create Student Account"
              : lang === "hi" ? "Password Reset Karein" : "Reset Password"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {lang === "hi"
            ? "Apni AI Teacher chats aur mock test history har device par save rakhein."
            : "Sync your AI Teacher chats and mock test scores across devices."}
        </p>

        {mode !== "forgot" && (
          <div className="mt-5 space-y-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => handleOAuth("google")}
              className="w-full justify-center gap-2.5 border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#F2F2F2]"
            >
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-[18px] w-[18px]">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              <span>{lang === "hi" ? "Google se Continue Karein" : "Continue with Google"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => handleOAuth("lovable")}
              className="w-full justify-center gap-2.5"
            >
              <LovableMark className="h-[18px] w-[18px]" />
              <span>{lang === "hi" ? "Lovable se Continue Karein" : "Continue with Lovable"}</span>
            </Button>

            <div className="relative py-2 text-center text-xs text-muted-foreground">
              <span className="bg-card px-2">{lang === "hi" ? "ya Email se" : "or with email"}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="mt-2 space-y-3.5">
          {mode === "signup" && (
            <>
              <div>
                <Label htmlFor="signup-name">{lang === "hi" ? "Student ka Naam" : "Full Name"}</Label>
                <Input id="signup-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="signup-exam">{lang === "hi" ? "Target Exam" : "Target Exam"}</Label>
                <select
                  id="signup-exam"
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {EXAM_PATTERNS.map((ex) => (
                    <option key={ex.code} value={ex.name}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <Label htmlFor="auth-email">Email</Label>
            <Input id="auth-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
          </div>

          {mode !== "forgot" && (
            <div>
              <Label htmlFor="auth-pass">Password</Label>
              <Input id="auth-pass" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1" />
            </div>
          )}

          <Button type="submit" disabled={busy} className="w-full font-semibold">
            {mode === "login"
              ? lang === "hi" ? "Login Karein" : "Sign In"
              : mode === "signup"
                ? lang === "hi" ? "Sign Up Karein" : "Create Account"
                : lang === "hi" ? "Reset Link Bhejein" : "Send Reset Link"}
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          {mode === "login" ? (
            <>
              <button type="button" onClick={() => setMode("signup")} className="font-semibold text-primary hover:underline">
                {lang === "hi" ? "Naya account banayein" : "Create an account"}
              </button>
              <button type="button" onClick={() => setMode("forgot")} className="hover:underline">
                {lang === "hi" ? "Password bhool gaye?" : "Forgot password?"}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setMode("login")} className="font-semibold text-primary hover:underline">
              {lang === "hi" ? "Wapas Login par jayein" : "Back to Sign In"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}