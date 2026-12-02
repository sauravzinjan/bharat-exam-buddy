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
import { BookOpenCheck, Crown, Home, Languages, MessageSquareText, TrendingUp, User } from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppProvider, useApp } from "@/lib/app-context";
import { ProPlanModal } from "@/components/ProPlanModal";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import logoUrl from "@/assets/logo-concept-2.png";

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
        <ProPlanModal />
        <Toaster position="top-center" richColors />
      </AppProvider>
    </QueryClientProvider>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const { lang, toggleLang, user, profile, setProModalOpen } = useApp();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <img src={logoUrl} alt="SZ TestGuru AI" width={34} height={34} className="h-8 w-8 rounded-full object-contain" />
            <span className="font-display text-base font-bold tracking-tight text-primary sm:text-lg">
              SZ TestGuru AI
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              to="/"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {lang === "hi" ? "Home" : "Home"}
            </Link>
            <Link
              to="/mock-test"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/mock-test") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {lang === "hi" ? "Mock Paper" : "Mock Test"}
            </Link>
            <Link
              to="/chat"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/chat") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {lang === "hi" ? "AI Teacher" : "AI Teacher"}
            </Link>
            <Link
              to="/progress"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive("/progress") ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {lang === "hi" ? "Progress" : "Progress"}
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleLang}
              className="h-8 gap-1 px-2.5 text-xs font-semibold"
              aria-label="Toggle language"
            >
              <Languages className="h-3.5 w-3.5 text-primary" />
              {lang === "hi" ? "हिं / EN" : "EN / हिं"}
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={() => setProModalOpen(true)}
              className="h-8 gap-1 px-2.5 text-xs font-semibold"
            >
              <Crown className="h-3.5 w-3.5" />
              <span>Pro ₹99</span>
            </Button>

            <Link to="/auth">
              <Button type="button" variant="secondary" size="sm" className="h-8 gap-1.5 px-2.5 text-xs font-semibold">
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {user ? (profile?.full_name || "Profile") : lang === "hi" ? "Login" : "Sign In"}
                </span>
              </Button>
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
            <span>Home</span>
          </Link>
          <Link
            to="/mock-test"
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive("/mock-test") ? "text-primary" : "text-muted-foreground"}`}
          >
            <BookOpenCheck className="h-4 w-4" />
            <span>{lang === "hi" ? "Mock" : "Mock"}</span>
          </Link>
          <Link
            to="/chat"
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive("/chat") ? "text-primary" : "text-muted-foreground"}`}
          >
            <MessageSquareText className="h-4 w-4" />
            <span>AI Teacher</span>
          </Link>
          <Link
            to="/progress"
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive("/progress") ? "text-primary" : "text-muted-foreground"}`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>Progress</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
