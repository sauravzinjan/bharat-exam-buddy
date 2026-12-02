import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — SZ TestGuru AI" },
      { name: "description", content: "SZ TestGuru AI account ka naya password set karein." },
      { property: "og:title", content: "Reset Password — SZ TestGuru AI" },
      { property: "og:description", content: "Set a new password for your SZ TestGuru AI account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { lang } = useApp();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [validRecovery, setValidRecovery] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.includes("type=recovery")) {
      setValidRecovery(true);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(lang === "hi" ? "Naya password save ho gaya!" : "Password updated!");
      navigate({ to: "/auth" });
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h1 className="text-xl font-bold">{lang === "hi" ? "Naya Password Set Karein" : "Set New Password"}</h1>
        {!validRecovery && (
          <p className="mt-2 text-xs text-muted-foreground">
            {lang === "hi"
              ? "Email mein aaye hue recovery link se is page ko kholein."
              : "Open this page from the password reset link sent to your email."}
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="new-pass">{lang === "hi" ? "Naya Password" : "New Password"}</Label>
            <Input id="new-pass" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1" />
          </div>
          <Button type="submit" disabled={busy} className="w-full">
            {lang === "hi" ? "Password Update Karein" : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}