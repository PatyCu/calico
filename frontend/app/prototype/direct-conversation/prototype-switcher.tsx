"use client";
// PROTOTYPE, throwaway. Floating variant switcher.

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function PrototypeSwitcher({ variants, current }: { variants: { key: string; name: string }[]; current: string }) {
  const router = useRouter();
  const index = Math.max(0, variants.findIndex((v) => v.key === current));
  const go = (delta: number) => {
    const next = variants[(index + delta + variants.length) % variants.length];
    router.replace(`?variant=${next.key}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;
  const v = variants[index];
  return (
    <nav className="pt-switcher" aria-label="Prototype variants">
      <button onClick={() => go(-1)} aria-label="Previous variant">←</button>
      <span>{v.key} ({v.name})</span>
      <button onClick={() => go(1)} aria-label="Next variant">→</button>
    </nav>
  );
}
