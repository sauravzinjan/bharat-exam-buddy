import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Camera,
  Check,
  Loader2,
  MessageSquarePlus,
  MessageSquareText,
  PanelLeft,
  Pencil,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { askExamTeacherFn } from "@/lib/ai.functions";
import { useApp } from "@/lib/app-context";
import { pickLang } from "@/lib/exam-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Exam Teacher — SZ TestGuru AI" },
      {
        name: "description",
        content: "UPSC, MPSC, SSC, Railway aur Police Bharti ke doubts AI Teacher se puchein aur 3 practice MCQs payein.",
      },
      { property: "og:title", content: "AI Exam Teacher — SZ TestGuru AI" },
      { property: "og:description", content: "Ask your government exam doubts and get clear notes with 3 practice MCQs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

interface ChatThread {
  id: string;
  title: string;
  subject: string;
  updated_at: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageDataUrl?: string;
}

const SUBJECTS = ["General", "Polity", "History", "Geography", "Economy", "Science", "Current Affairs"] as const;
const GUEST_THREADS_KEY = "sz_testguru_guest_threads";
const GUEST_MSGS_PREFIX = "sz_testguru_guest_msgs_";

const STARTERS_HI = [
  "Fundamental Rights (Article 12-35) saral bhasha mein samjhao",
  "1857 ki kranti ke mukhya karan aur leader batao",
  "RBI ke Repo Rate aur Reverse Repo Rate mein kya antar hai?",
];

const STARTERS_EN = [
  "Explain Fundamental Rights (Articles 12-35) for UPSC/MPSC",
  "Key causes and leaders of the Revolt of 1857",
  "Difference between RBI Repo Rate and Reverse Repo Rate",
];

const STARTERS_MR = [
  "मूलभूत हक्क (कलम 12-35) MPSC साठी सोप्या भाषेत समजावून सांगा",
  "1857 च्या उठावाची मुख्य कारणे आणि नेते सांगा",
  "RBI चा रेपो रेट आणि रिव्हर्स रेपो रेट यातील फरक काय?",
];

function readGuestThreads(): ChatThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_THREADS_KEY);
    return raw ? (JSON.parse(raw) as ChatThread[]) : [];
  } catch {
    return [];
  }
}

function writeGuestThreads(threads: ChatThread[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(GUEST_THREADS_KEY, JSON.stringify(threads));
  }
}

function readGuestMessages(threadId: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_MSGS_PREFIX + threadId);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

function writeGuestMessages(threadId: string, messages: ChatMessage[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(GUEST_MSGS_PREFIX + threadId, JSON.stringify(messages));
  }
}

function ChatPage() {
  const { lang, user } = useApp();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [subject, setSubject] = useState<string>("General");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadThreads = useCallback(async () => {
    if (user?.id) {
      const { data } = await supabase
        .from("chat_threads")
        .select("id, title, subject, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });
      setThreads(data ?? []);
    } else {
      setThreads(readGuestThreads());
    }
  }, [user]);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  const openThread = useCallback(
    async (thread: ChatThread) => {
      setActiveThreadId(thread.id);
      setSubject(thread.subject || "General");
      setSidebarOpen(false);
      if (user?.id) {
        const { data } = await supabase
          .from("chat_messages")
          .select("id, role, content")
          .eq("thread_id", thread.id)
          .order("created_at", { ascending: true });
        setMessages(
          (data ?? []).map((m) => ({
            id: m.id,
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          }))
        );
      } else {
        setMessages(readGuestMessages(thread.id));
      }
    },
    [user]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleNewChat = () => {
    setActiveThreadId(null);
    setMessages([]);
    setAttachedImage(null);
    setSidebarOpen(false);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(pickLang(lang, "Kripya sirf photo (image) chunein.", "Please select an image file.", "कृपया फक्त फोटो निवडा."));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(pickLang(lang, "Photo 5MB se chhoti honi chahiye.", "Image must be under 5MB.", "फोटो 5MB पेक्षा लहान असावा."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAttachedImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRenameSave = async (threadId: string) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    if (user?.id) {
      await supabase.from("chat_threads").update({ title: trimmed }).eq("id", threadId).eq("user_id", user.id);
    }
    setThreads((prev) => {
      const next = prev.map((t) => (t.id === threadId ? { ...t, title: trimmed } : t));
      if (!user?.id) writeGuestThreads(next);
      return next;
    });
    setEditingId(null);
  };

  const handleDeleteThread = async (threadId: string) => {
    if (user?.id) {
      await supabase.from("chat_threads").delete().eq("id", threadId).eq("user_id", user.id);
    } else if (typeof window !== "undefined") {
      window.localStorage.removeItem(GUEST_MSGS_PREFIX + threadId);
    }
    setThreads((prev) => {
      const next = prev.filter((t) => t.id !== threadId);
      if (!user?.id) writeGuestThreads(next);
      return next;
    });
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
      setMessages([]);
    }
  };

  const sendPrompt = async (promptText: string) => {
    const text = promptText.trim();
    const imageToSend = attachedImage;
    if ((!text && !imageToSend) || sending) return;
    const effectiveText =
      text ||
      pickLang(
        lang,
        "Is photo mein diye gaye sawaal ko step-by-step solve karke samjhao.",
        "Please read the question in this photo and explain the solution step-by-step.",
        "या फोटोमधील प्रश्न वाचून सोप्या भाषेत टप्प्याटप्प्याने सोडवून समजावून सांगा."
      );
    setInput("");
    setAttachedImage(null);
    setSending(true);

    let threadId = activeThreadId;
    const title = effectiveText.length > 42 ? `${effectiveText.slice(0, 42)}…` : effectiveText;

    if (!threadId) {
      if (user?.id) {
        const { data } = await supabase
          .from("chat_threads")
          .insert({ user_id: user.id, title, subject })
          .select("id, title, subject, updated_at")
          .single();
        if (data) {
          threadId = data.id;
          setActiveThreadId(data.id);
          setThreads((prev) => [data, ...prev]);
        }
      } else {
        const guestThread: ChatThread = {
          id: `local-${Date.now()}`,
          title,
          subject,
          updated_at: new Date().toISOString(),
        };
        threadId = guestThread.id;
        setActiveThreadId(guestThread.id);
        setThreads((prev) => {
          const next = [guestThread, ...prev];
          writeGuestThreads(next);
          return next;
        });
      }
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: effectiveText,
      ...(imageToSend ? { imageDataUrl: imageToSend } : {}),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);

    if (threadId) {
      if (user?.id) {
        await supabase.from("chat_messages").insert({
          thread_id: threadId,
          user_id: user.id,
          role: "user",
          content: imageToSend ? `[Photo Doubt] ${effectiveText}` : effectiveText,
        });
      } else {
        writeGuestMessages(
          threadId,
          nextHistory.map(({ imageDataUrl: _img, ...rest }) => rest)
        );
      }
    }

    try {
      const res = await askExamTeacherFn({
        data: {
          messages: nextHistory.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          lang,
          subject,
          ...(imageToSend ? { imageDataUrl: imageToSend } : {}),
        },
      });
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          res.reply ||
          pickLang(
            lang,
            "Koi jawab nahi mila, dobara puchein.",
            "No reply received, please try again.",
            "उत्तर मिळाले नाही, कृपया पुन्हा प्रयत्न करा."
          ),
      };
      const updated = [...nextHistory, aiMsg];
      setMessages(updated);
      if (threadId) {
        if (user?.id) {
          await supabase.from("chat_messages").insert({
            thread_id: threadId,
            user_id: user.id,
            role: "assistant",
            content: aiMsg.content,
          });
          await supabase
            .from("chat_threads")
            .update({ updated_at: new Date().toISOString() })
            .eq("id", threadId)
            .eq("user_id", user.id);
        } else {
          writeGuestMessages(
            threadId,
            updated.map(({ imageDataUrl: _img, ...rest }) => rest)
          );
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: pickLang(
            lang,
            "Abhi AI Teacher se sampark nahi ho paya. Kripya thodi der baad dobara koshish karein.",
            "Could not reach AI Teacher right now. Please try again in a moment.",
            "सध्या AI शिक्षकांशी संपर्क होऊ शकला नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा."
          ),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const starters = pickLang(lang, STARTERS_HI, STARTERS_EN, STARTERS_MR);

  return (
    <div className="mx-auto flex h-[calc(100dvh-7.5rem)] max-w-6xl overflow-hidden bg-background md:h-[calc(100dvh-4rem)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border bg-card transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-3">
          <Button onClick={handleNewChat} className="flex-1 justify-start gap-2" size="sm">
            <MessageSquarePlus className="h-4 w-4" />
            {pickLang(lang, "New Chat", "New Chat", "नवीन चॅट")}
          </Button>
          <Button variant="ghost" size="icon" className="ml-1 md:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {threads.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              {pickLang(
                lang,
                "Koi purani chat nahi hai. Naya sawaal puchkar shuru karein.",
                "No saved chats yet. Ask your first doubt to start.",
                "अजून जुन्या चॅट्स नाहीत. पहिली शंका विचारून सुरुवात करा."
              )}
            </p>
          ) : (
            <div className="space-y-1">
              {threads.map((t) => (
                <div
                  key={t.id}
                  className={`group flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                    activeThreadId === t.id
                      ? "bg-secondary font-semibold text-primary"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  {editingId === t.id ? (
                    <div className="flex flex-1 items-center gap-1">
                      <Input
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void handleRenameSave(t.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="h-7 text-xs"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => void handleRenameSave(t.id)}
                        className="rounded p-1 text-primary hover:bg-background"
                        aria-label="Save title"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => void openThread(t)}
                        className="flex min-w-0 flex-1 flex-col items-start text-left"
                      >
                        <span className="w-full truncate">{t.title}</span>
                        <span className="text-[10px] font-normal text-muted-foreground">{t.subject}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(t.id);
                          setEditingTitle(t.title);
                        }}
                        className="rounded p-1 text-muted-foreground opacity-70 hover:bg-background hover:text-foreground group-hover:opacity-100"
                        aria-label="Rename chat"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteThread(t.id)}
                        className="rounded p-1 text-muted-foreground opacity-70 hover:bg-background hover:text-destructive group-hover:opacity-100"
                        aria-label="Delete chat"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {!user && (
          <div className="border-t border-border p-3 text-xs text-muted-foreground">
            <p>
              {pickLang(
                lang,
                "Chats har device par save rakhne ke liye login karein.",
                "Sign in to sync your chats across devices.",
                "तुमच्या चॅट्स सर्व डिव्हाइसवर सेव्ह ठेवण्यासाठी लॉगिन करा."
              )}
            </p>
            <Link to="/auth" className="mt-1.5 inline-block font-semibold text-primary underline">
              {pickLang(lang, "Login / Sign up", "Login / Sign up", "लॉगिन / साइन अप")}
            </Link>
          </div>
        )}
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(true)}>
              <PanelLeft className="h-4 w-4" />
            </Button>
            <Sparkles className="h-4 w-4 text-primary" />
            <h1 className="text-sm font-bold text-foreground sm:text-base">
              {pickLang(lang, "AI Exam Teacher", "AI Exam Teacher", "AI परीक्षा शिक्षक")}
            </h1>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto">
            {SUBJECTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSubject(s)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  subject === s
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-xl py-8 text-center">
              <MessageSquareText className="mx-auto h-10 w-10 text-primary" />
              <h2 className="mt-3 text-lg font-bold text-foreground">
                {pickLang(lang, "Apna Exam Doubt Puchein", "Ask Your Exam Doubt", "तुमची परीक्षा शंका विचारा")}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {pickLang(
                  lang,
                  "Sawaal likhein ya kitab/paper ki photo upload karein—milega step-by-step hal + 3 Practice MCQs.",
                  "Type a doubt or upload a photo of a book/paper question—get a step-by-step solution + 3 MCQs.",
                  "प्रश्न लिहा किंवा पुस्तक/पेपरचा फोटो अपलोड करा—मिळेल सोपे स्पष्टीकरण + 3 सराव प्रश्न."
                )}
              </p>
              <div className="mt-5 grid gap-2 text-left">
                {starters.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendPrompt(q)}
                    className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-foreground"
                    }`}
                  >
                    {m.imageDataUrl && (
                      <img
                        src={m.imageDataUrl}
                        alt="Uploaded question"
                        className="mb-2 max-h-56 rounded-lg object-contain"
                      />
                    )}
                    {m.content}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  {pickLang(
                    lang,
                    "AI Teacher jawab taiyar kar raha hai…",
                    "AI Teacher is preparing your answer…",
                    "AI शिक्षक उत्तर तयार करत आहेत…"
                  )}
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendPrompt(input);
          }}
          className="border-t border-border bg-card p-3"
        >
          {attachedImage && (
            <div className="mx-auto mb-2 flex max-w-3xl items-center gap-2 rounded-xl border border-primary/30 bg-secondary/50 p-2">
              <img src={attachedImage} alt="Selected question" className="h-14 w-14 rounded-lg object-cover" />
              <p className="flex-1 text-xs font-medium text-foreground">
                {pickLang(
                  lang,
                  "Photo jud gayi hai—Send dabayein ya sawaal likhein.",
                  "Photo attached—tap Ask or add a note.",
                  "फोटो जोडला आहे—विचारा दाबा किंवा प्रश्न लिहा."
                )}
              </p>
              <Button type="button" variant="ghost" size="icon" onClick={() => setAttachedImage(null)} aria-label="Remove photo">
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          <div className="mx-auto flex max-w-3xl gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImagePick}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={sending}
              onClick={() => fileInputRef.current?.click()}
              aria-label={pickLang(lang, "Photo upload karein", "Upload question photo", "प्रश्नाचा फोटो अपलोड करा")}
              title={pickLang(lang, "Photo se doubt solve karein", "Solve doubt from photo", "फोटोवरून प्रश्न सोडवा")}
              className="shrink-0"
            >
              <Camera className="h-4 w-4 text-primary" />
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={pickLang(
                lang,
                "Sawaal likhein ya Camera icon se photo upload karein…",
                "Type any doubt or upload a photo using the camera icon…",
                "कोणतीही शंका लिहा किंवा कॅमेरा आयकॉनवरून फोटो अपलोड करा…"
              )}
              disabled={sending}
              className="flex-1"
            />
            <Button type="submit" disabled={sending || (!input.trim() && !attachedImage)} className="gap-1.5">
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{pickLang(lang, "Puchein", "Ask", "विचारा")}</span>
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}