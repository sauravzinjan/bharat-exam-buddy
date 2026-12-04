import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { AppLang } from "@/lib/exam-data";

export interface StudentProfile {
  id: string;
  full_name: string;
  target_exam: string;
  preferred_language: string;
  is_pro: boolean;
  avatar_url?: string | null;
}

export interface LocalExamAttempt {
  id: string;
  exam_code: string;
  exam_name: string;
  mode: "full_mock" | "quick_quiz";
  total_questions: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  score: number;
  max_marks: number;
  percentile: number;
  time_taken_seconds: number;
  subject_breakdown: Record<string, { total: number; correct: number; wrong: number }>;
  created_at: string;
}

const LANG_KEY = "sz_testguru_lang";
const ATTEMPTS_KEY = "sz_testguru_local_attempts";

interface AppContextValue {
  lang: AppLang;
  setLang: (l: AppLang) => void;
  toggleLang: () => void;
  user: User | null;
  profile: StudentProfile | null;
  authLoading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  proModalOpen: boolean;
  setProModalOpen: (open: boolean) => void;
  saveAttempt: (attempt: Omit<LocalExamAttempt, "id" | "created_at">) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function readLocalAttempts(): LocalExamAttempt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalExamAttempt[]) : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>("hi");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [proModalOpen, setProModalOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "hi" || saved === "mr") setLangState(saved);
  }, []);

  const setLang = useCallback((next: AppLang) => {
    setLangState(next);
    if (typeof window !== "undefined") window.localStorage.setItem(LANG_KEY, next);
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "hi" ? "mr" : lang === "mr" ? "en" : "hi");
  }, [lang, setLang]);

  const fetchProfile = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, target_exam, preferred_language, is_pro, avatar_url")
      .eq("id", uid)
      .maybeSingle();
    if (data) setProfile(data);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user?.id) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user ?? null);
      if (data.user) fetchProfile(data.user.id);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        fetchProfile(nextUser.id);
      } else {
        setProfile(null);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const saveAttempt = useCallback(
    async (attempt: Omit<LocalExamAttempt, "id" | "created_at">) => {
      const localItem: LocalExamAttempt = {
        ...attempt,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      };
      if (typeof window !== "undefined") {
        const existing = readLocalAttempts();
        window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify([localItem, ...existing].slice(0, 50)));
      }
      if (user?.id) {
        await supabase.from("exam_attempts").insert({
          user_id: user.id,
          exam_code: attempt.exam_code,
          exam_name: attempt.exam_name,
          mode: attempt.mode,
          total_questions: attempt.total_questions,
          correct_count: attempt.correct_count,
          wrong_count: attempt.wrong_count,
          unanswered_count: attempt.unanswered_count,
          score: attempt.score,
          max_marks: attempt.max_marks,
          percentile: attempt.percentile,
          time_taken_seconds: attempt.time_taken_seconds,
          subject_breakdown: attempt.subject_breakdown,
        });
      }
    },
    [user]
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        user,
        profile,
        authLoading,
        refreshProfile,
        signOut,
        proModalOpen,
        setProModalOpen,
        saveAttempt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}