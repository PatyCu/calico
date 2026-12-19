"use client";
// PROTOTYPE, throwaway, never merge to main. Three variants of a Direct-focused
// conversation, switchable via ?variant=A|B|C on /prototype/direct-conversation.
// Answers https://github.com/PatyCu/calico/issues/7. Made-up Directs, in-memory state.

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import "./prototype.css";
import { PrototypeSwitcher } from "./prototype-switcher";
import { usePrototypeState } from "./use-prototype-state";
import { VariantA, name as nameA } from "./variant-a";
import { VariantB, name as nameB } from "./variant-b";
import { VariantC, name as nameC } from "./variant-c";

const variants = [{ key: "A", name: nameA }, { key: "B", name: nameB }, { key: "C", name: nameC }];

function Prototype() {
  const variant = useSearchParams().get("variant") ?? "A";
  const s = usePrototypeState();
  return (
    <div className="pt-root">
      <div className="pt-topbar"><strong>calico</strong> <span className="tag">Prototype</span></div>
      {variant === "A" && <VariantA s={s} />}
      {variant === "B" && <VariantB s={s} />}
      {variant === "C" && <VariantC s={s} />}
      <PrototypeSwitcher variants={variants} current={variant} />
    </div>
  );
}

export default function Page() {
  return <Suspense><Prototype /></Suspense>;
}
