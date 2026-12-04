import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { BookOpenCheck, Home, Languages, MessageSquareText, Sparkles, TrendingUp } from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppProvider, useApp } from "@/lib/app-context";
import { pickLang } from "@/lib/exam-data";
import { AuthGateCard } from "@/components/AuthGateCard";
import { StudentAvatar } from "@/components/StudentAvatar";
import { Toaster } from "@/components/ui/sonner";
import szLogoAsset from "@/assets/sz-logo-circular.png.asset.json";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#0B0B0D" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "SZ TestGuru" },
      { title: "SZ TestGuru AI — Sarkari Exam Taiyari" },
      { name: "description", content: "UPSC, MPSC, SSC, Railway aur Police Bharti ke liye AI PYQ Mock Tests aur AI Exam Teacher." },
      { property: "og:title", content: "SZ TestGuru AI — Sarkari Exam Taiyari" },
      { property: "og:description", content: "UPSC, MPSC, SSC, Railway aur Police Bharti ke liye AI PYQ Mock Tests aur AI Exam Teacher." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <AppShell>
          <Outlet />
        </AppShell>
        <Toaster position="top-center" richColors />
      </AppProvider>
    </QueryClientProvider>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const { lang, setLang, user, profile, authLoading } = useApp();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  const isPublicAuthPath = pathname === "/auth" || pathname === "/reset-password";
  if (!authLoading && !user && !isPublicAuthPath) {
    return <AuthGateCard />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link to="/" aria-label="Home" className="flex items-center">
            <img
              src={szLogoAsset.url}
              alt="SZ TestGuru AI"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full border border-primary/60 object-cover"
            />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              to="/"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {pickLang(lang, "Home", "Home", "होम")}
            </Link>
            <Link
              to="/mock-test"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/mock-test") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {pickLang(lang, "Mock Paper", "Mock Test", "मॉक पेपर")}
            </Link>
            <Link
              to="/chat"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/chat") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {pickLang(lang, "AI Teacher", "AI Teacher", "AI शिक्षक")}
            </Link>
            <Link
              to="/progress"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/progress") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {pickLang(lang, "Progress", "Progress", "प्रगती")}
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label="Select language"
              className="inline-flex h-8 items-center rounded-md border border-input bg-background p-0.5 text-[11px] font-semibold"
            >
              <Languages className="mx-1 hidden h-3.5 w-3.5 text-primary sm:block" />
              {(
                [
                  { code: "hi", label: "हिं" },
                  { code: "mr", label: "मरा" },
                  { code: "en", label: "EN" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`rounded px-1.5 py-1 transition-colors ${
                    lang === item.code
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <span className="inline-flex h-8 items-center gap-1 rounded-full border border-primary/60 bg-primary/15 px-2.5 text-[11px] font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">100% Free for All Students</span>
              <span className="sm:hidden">100% Free</span>
            </span>

            <Link to="/auth" aria-label="Student Profile" className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 p-0.5 pr-2 text-xs font-semibold text-foreground hover:border-primary/60">
              <StudentAvatar name={profile?.full_name || user?.email} avatarUrl={profile?.avatar_url} size="sm" />
              <span className="hidden max-w-[90px] truncate sm:inline">
                {profile?.full_name || pickLang(lang, "Profile", "Profile", "प्रोफाइल")}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-16 md:pb-0">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-4">
          <Link
            to="/"
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive("/") ? "text-primary" : "text-muted-foreground"}`}
          >
            <Home className="h-4 w-4" />
            <span>{pickLang(lang, "Home", "Home", "होम")}</span>
          </Link>
          <Link
            to="/mock-test"
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive("/mock-test") ? "text-primary" : "text-muted-foreground"}`}
          >
            <BookOpenCheck className="h-4 w-4" />
            <span>{pickLang(lang, "Mock", "Mock", "मॉक")}</span>
          </Link>
          <Link
            to="/chat"
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive("/chat") ? "text-primary" : "text-muted-foreground"}`}
          >
            <MessageSquareText className="h-4 w-4" />
            <span>{pickLang(lang, "AI Teacher", "AI Teacher", "AI शिक्षक")}</span>
          </Link>
          <Link
            to="/progress"
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive("/progress") ? "text-primary" : "text-muted-foreground"}`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>{pickLang(lang, "Progress", "Progress", "प्रगती")}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
