"use client";
// PROTOTYPE, throwaway. In-memory state shared by the variants.

import { useState } from "react";
import { evidence as seed, initialCandidates, type Evidence } from "./mock-data";

export function usePrototypeState() {
  const [evidence, setEvidence] = useState<Evidence[]>(seed);
  const [candidates, setCandidates] = useState<Evidence[]>(initialCandidates);
  const [contextLabel, setContextLabel] = useState<string>("");
  const [copied, setCopied] = useState(false);

  return {
    evidence,
    candidates,
    contextLabel,
    copied,
    confirm(id: string) {
      const item = candidates.find((c) => c.id === id);
      if (!item) return;
      setEvidence((e) => [item, ...e]);
      setCandidates((c) => c.filter((x) => x.id !== id));
    },
    discard(id: string) {
      setCandidates((c) => c.filter((x) => x.id !== id));
    },
    setContextLabel,
    async copy(text: string) {
      try { await navigator.clipboard.writeText(text); } catch { /* prototype */ }
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    },
  };
}

export type PrototypeState = ReturnType<typeof usePrototypeState>;
