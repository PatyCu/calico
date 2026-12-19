"use client";
// PROTOTYPE, throwaway. Variant C: stage-based flow per Direct (Prep → 1on1 → Review), chat is secondary.

import { useState } from "react";
import { ActivityChart } from "./activity-chart";
import { ContextLabel } from "./variant-a";
import { activityChange, directs, evidenceGap, followUpTopics, reviewDraft } from "./mock-data";
import type { PrototypeState } from "./use-prototype-state";

export const name = "Prep · 1on1 · Review stages";
const stages = ["Prep", "1on1", "Review"] as const;

export function VariantC({ s }: { s: PrototypeState }) {
  const [stage, setStage] = useState<(typeof stages)[number]>("Prep");
  const [ask, setAsk] = useState(false);
  const maya = directs[0];
  return (
    <div className="pt-c">
      <div className="pt-c-head">
        <div><span className="pt-muted">Direct</span><h2 className="pt-c-name">{maya.name}</h2><span className="pt-muted">{maya.role} · next 1on1 {maya.next1on1}</span></div>
        <ol className="pt-c-stages">
          {stages.map((st, i) => <li key={st}><button aria-current={stage === st ? "step" : undefined} onClick={() => setStage(st)}>{i + 1}. {st}</button></li>)}
        </ol>
      </div>

      {stage === "Prep" && (
        <div className="pt-c-doc">
          <h3>Agenda for {maya.next1on1}</h3>
          <p className="pt-muted">Proposed by Calico. You decide what to raise.</p>
          {followUpTopics.map((t) => <label key={t.id} className="pt-check big"><input type="checkbox" defaultChecked /> <span>{t.text}<br /><span className="pt-muted">{t.why}</span></span></label>)}
          <hr />
          <div className="pt-c-two">
            <div><h4>Evidence Gap</h4><p>{evidenceGap.text}</p></div>
            <div><h4>Activity Change</h4><ActivityChart /><p>{activityChange.text}</p><ContextLabel s={s} /></div>
          </div>
          <button className="pt-primary" onClick={() => setStage("1on1")}>Start 1on1 notes →</button>
        </div>
      )}

      {stage === "1on1" && (
        <div className="pt-c-split">
          <div className="pt-c-notes">
            <h3>Live notes</h3>
            <textarea rows={12} defaultValue={"- Ledger: will split migration into 3 reversible steps\n- Wants to own Q1 reliability roadmap\n- Was off sick most of 7–21 Dec"} />
            <p className="pt-muted">Calico turns your notes into Candidate Evidence as you type.</p>
          </div>
          <div className="pt-c-tray">
            <h3>Candidate Evidence</h3>
            {s.candidates.map((c) => <div key={c.id} className="pt-ev candidate"><p>{c.text}</p><div className="pt-actions"><button className="pt-primary" onClick={() => s.confirm(c.id)}>Confirm</button><button onClick={() => s.discard(c.id)}>Discard</button></div></div>)}
            {s.candidates.length === 0 && <p className="pt-muted">All reviewed. {s.evidence.length} Evidence items for Maya.</p>}
            <h3>Agenda</h3>
            {followUpTopics.map((t) => <label key={t.id} className="pt-check"><input type="checkbox" /> {t.text}</label>)}
          </div>
        </div>
      )}

      {stage === "Review" && (
        <div className="pt-c-split">
          <div className="pt-c-notes">
            <div className="pt-doc-head"><h3>H2 Review draft</h3><button className="pt-primary" onClick={() => s.copy(reviewDraft)}>{s.copied ? "Copied" : "Copy to HR tool"}</button></div>
            <textarea rows={16} defaultValue={reviewDraft} />
          </div>
          <div className="pt-c-tray">
            <h3>Evidence this cycle</h3>
            {s.evidence.map((e) => <div key={e.id} className="pt-ev"><span className="pt-muted">{e.date} · {e.feedbackFrom ? `Feedback from ${e.feedbackFrom}` : e.source}</span><p>{e.text}</p></div>)}
          </div>
        </div>
      )}

      <button className="pt-c-ask" onClick={() => setAsk(!ask)}>{ask ? "Close" : "Ask Calico about Maya"}</button>
      {ask && <div className="pt-c-drawer"><p className="pt-muted">Chat scoped to Maya, as a drawer over the current stage.</p><textarea rows={3} placeholder="e.g. What did Maya say about on-call last month?" /></div>}
    </div>
  );
}
