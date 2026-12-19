"use client";
// PROTOTYPE, throwaway. Variant A: everything inline in one thread, Claude-app style.

import { useState } from "react";
import { ActivityChart } from "./activity-chart";
import { activityChange, conversationTurns, directs, evidenceGap, followUpTopics, reviewDraft } from "./mock-data";
import type { PrototypeState } from "./use-prototype-state";

export const name = "Inline thread";

export function VariantA({ s }: { s: PrototypeState }) {
  const [showReview, setShowReview] = useState(false);
  const maya = directs[0];
  return (
    <div className="pt-a">
      <div className="pt-a-bar">
        <span className="pt-scope">About <strong>{maya.name}</strong> ▾</span>
        <span className="pt-muted">Only Maya&apos;s record is used in this conversation</span>
      </div>
      <div className="pt-a-thread">
        <Turn who="em" text={conversationTurns[0].text} />
        <Turn who="ai" text={conversationTurns[1].text}>
          <section className="pt-card">
            <h3>1on1 prep · {maya.next1on1}</h3>
            <h4>Follow-up Topics</h4>
            <ul className="pt-list">{followUpTopics.map((t) => <li key={t.id}>{t.text} <span className="pt-muted">· {t.why}</span></li>)}</ul>
            <h4>Evidence Gap</h4>
            <p>{evidenceGap.text}</p>
            <h4>Activity Change</h4>
            <ActivityChart />
            <p>{activityChange.text}</p>
            <ContextLabel s={s} />
          </section>
        </Turn>
        <Turn who="em" text={conversationTurns[2].text} />
        <Turn who="ai" text={conversationTurns[3].text}>
          {s.candidates.map((c) => (
            <div key={c.id} className="pt-candidate">
              <span className="pt-pill">Candidate Evidence</span>
              <p>{c.text}</p>
              <p className="pt-muted">{c.date} · {c.source}</p>
              <div className="pt-actions"><button className="pt-primary" onClick={() => s.confirm(c.id)}>Confirm</button><button onClick={() => s.discard(c.id)}>Discard</button></div>
            </div>
          ))}
          {s.candidates.length === 0 && <p className="pt-muted">✓ Maya now has {s.evidence.length} Evidence items.</p>}
        </Turn>
        {!showReview && <button className="pt-suggest" onClick={() => setShowReview(true)}>Draft Maya&apos;s H2 Review</button>}
        {showReview && (
          <Turn who="ai" text="Here's a draft built only from confirmed Evidence. Each claim cites its source.">
            <section className="pt-card pt-doc">
              <div className="pt-doc-head"><h3>H2 Review draft</h3><button className="pt-primary" onClick={() => s.copy(reviewDraft)}>{s.copied ? "Copied" : "Copy"}</button></div>
              <pre>{reviewDraft}</pre>
            </section>
          </Turn>
        )}
      </div>
      <div className="pt-composer"><textarea rows={2} placeholder="Tell Calico about Maya…" /></div>
    </div>
  );
}

function Turn({ who, text, children }: { who: string; text: string; children?: React.ReactNode }) {
  return (
    <div className={`pt-turn ${who}`}>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function ContextLabel({ s }: { s: PrototypeState }) {
  return (
    <label className="pt-context">
      <span>Context Label</span>
      <input value={s.contextLabel} onChange={(e) => s.setContextLabel(e.target.value)} placeholder="Explain this change, e.g. on vacation 7–21 Dec" />
    </label>
  );
}
