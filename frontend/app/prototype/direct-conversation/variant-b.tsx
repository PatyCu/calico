"use client";
// PROTOTYPE, throwaway. Variant B: Direct-scoped sidebar, plain chat, Direct record in a side panel.

import { useState } from "react";
import { ActivityChart } from "./activity-chart";
import { ContextLabel } from "./variant-a";
import { activityChange, conversations, conversationTurns, directs, evidenceGap, followUpTopics, reviewDraft } from "./mock-data";
import type { PrototypeState } from "./use-prototype-state";

export const name = "Three panes";
const tabs = ["Prep", "Evidence", "Activity", "Review"] as const;

export function VariantB({ s }: { s: PrototypeState }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Prep");
  return (
    <div className="pt-b">
      <nav className="pt-b-nav" aria-label="Directs">
        {directs.map((d) => (
          <div key={d.id} className={d.id === "maya" ? "pt-b-direct active" : "pt-b-direct"}>
            <strong>{d.name}</strong>
            <span className="pt-muted">Next 1on1 {d.next1on1}</span>
            {conversations.filter((c) => c.direct === d.id).map((c) => <span key={c.id} className={c.id === "c1" ? "pt-b-conv active" : "pt-b-conv"}>{c.title}</span>)}
          </div>
        ))}
        <button className="pt-b-new">+ New conversation</button>
      </nav>

      <section className="pt-b-chat" aria-label="Conversation">
        <div className="pt-b-chat-head"><strong>1on1 prep, 22 Dec</strong><span className="pt-muted"> · Maya Ortiz</span></div>
        <div className="pt-b-thread">
          {conversationTurns.map((t, i) => <div key={i} className={`pt-turn ${t.who}`}><p>{t.text}</p></div>)}
          {s.candidates.length > 0 && (
            <div className="pt-b-chips">
              {s.candidates.map((c) => (
                <span key={c.id} className="pt-chip">
                  {c.text}
                  <button onClick={() => s.confirm(c.id)} aria-label="Confirm">✓</button>
                  <button onClick={() => s.discard(c.id)} aria-label="Discard">✕</button>
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="pt-composer"><textarea rows={2} placeholder="Message about Maya…" /></div>
      </section>

      <aside className="pt-b-panel" aria-label="Maya's record">
        <div className="pt-b-tabs" role="tablist">
          {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}{t === "Evidence" && s.candidates.length > 0 ? ` (${s.candidates.length} new)` : ""}</button>)}
        </div>
        {tab === "Prep" && (
          <div className="pt-b-body">
            <h4>Follow-up Topics</h4>
            {followUpTopics.map((t) => <label key={t.id} className="pt-check"><input type="checkbox" /> <span>{t.text}<br /><span className="pt-muted">{t.why}</span></span></label>)}
            <h4>Evidence Gap</h4><p>{evidenceGap.text}</p>
            <h4>Activity Change</h4><p>{activityChange.text}</p>
            <button className="pt-link" onClick={() => setTab("Activity")}>See Activity →</button>
          </div>
        )}
        {tab === "Evidence" && (
          <div className="pt-b-body">
            {s.candidates.map((c) => <div key={c.id} className="pt-ev candidate"><span className="pt-pill">Candidate</span> {c.text}<div className="pt-actions"><button className="pt-primary" onClick={() => s.confirm(c.id)}>Confirm</button><button onClick={() => s.discard(c.id)}>Discard</button></div></div>)}
            {s.evidence.map((e) => <div key={e.id} className="pt-ev"><span className="pt-muted">{e.date} · {e.feedbackFrom ? `Feedback from ${e.feedbackFrom}` : e.source}</span><p>{e.text}</p></div>)}
          </div>
        )}
        {tab === "Activity" && (
          <div className="pt-b-body"><ActivityChart height={120} /><p>{activityChange.text}</p><ContextLabel s={s} /><p className="pt-muted">Activity is never Evidence.</p></div>
        )}
        {tab === "Review" && (
          <div className="pt-b-body">
            <div className="pt-doc-head"><h4>H2 Review draft</h4><button className="pt-primary" onClick={() => s.copy(reviewDraft)}>{s.copied ? "Copied" : "Copy"}</button></div>
            <pre className="pt-pre">{reviewDraft}</pre>
          </div>
        )}
      </aside>
    </div>
  );
}
