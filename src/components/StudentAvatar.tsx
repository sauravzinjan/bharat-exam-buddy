import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface StudentAvatarProps {
  name?: string | null | undefined;
  avatarUrl?: string | null | undefined;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASS = {
  sm: "h-7 w-7 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
};

export function StudentAvatar({ name, avatarUrl, size = "md", className = "" }: StudentAvatarProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!avatarUrl) {
      setResolvedUrl(null);
      return;
    }
    if (avatarUrl.startsWith("http://") || avatarUrl.startsWith("https://") || avatarUrl.startsWith("data:")) {
      setResolvedUrl(avatarUrl);
      return;
    }
    supabase.storage
      .from("avatars")
      .createSignedUrl(avatarUrl, 3600)
      .then(({ data }) => {
        if (active) setResolvedUrl(data?.signedUrl ?? null);
      });
    return () => {
      active = false;
    };
  }, [avatarUrl]);

  const initial = (name?.trim()?.[0] || "S").toUpperCase();

  if (resolvedUrl) {
    return (
      <img
        src={resolvedUrl}
        alt={name || "Student"}
        className={`rounded-full border border-primary/60 object-cover ${SIZE_CLASS[size]} ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name || "Student"}
      className={`flex shrink-0 items-center justify-center rounded-full border border-primary/70 bg-primary font-display font-bold text-primary-foreground ${SIZE_CLASS[size]} ${className}`}
    >
      {initial}
    </div>
  );
}