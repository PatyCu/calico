// PROTOTYPE, throwaway. Made-up Directs only. See issue #7.

export type Evidence = { id: string; date: string; text: string; source: string; feedbackFrom?: string };
export type FollowUpTopic = { id: string; text: string; why: string };
export type Week = { week: string; prs: number; reviews: number; jira: number };

export const directs = [
  { id: "maya", name: "Maya Ortiz", role: "Senior Engineer", next1on1: "Tue 22 Dec" },
  { id: "sam", name: "Sam Lee", role: "Engineer", next1on1: "Wed 23 Dec" },
  { id: "priya", name: "Priya Nair", role: "Staff Engineer", next1on1: "Mon 4 Jan" },
];

export const conversations = [
  { id: "c1", direct: "maya", title: "1on1 prep, 22 Dec", when: "Today" },
  { id: "c2", direct: "maya", title: "1on1 notes, 15 Dec", when: "Last week" },
  { id: "c3", direct: "sam", title: "Onboarding check", when: "Last week" },
  { id: "c4", direct: "maya", title: "H2 Review draft", when: "Dec" },
];

export const evidence: Evidence[] = [
  { id: "e1", date: "15 Dec", text: "Led the incident review for the payments outage and wrote the follow-up plan.", source: "1on1, 15 Dec" },
  { id: "e2", date: "9 Dec", text: "Mentored Sam through his first on-call shift.", source: "Feedback", feedbackFrom: "Sam Lee" },
  { id: "e3", date: "2 Dec", text: "Shipped the retry queue redesign two weeks ahead of plan.", source: "GitHub PR #812" },
  { id: "e4", date: "18 Nov", text: "Missed the design review deadline for the ledger split; flagged it a day late.", source: "1on1, 18 Nov" },
];

export const initialCandidates: Evidence[] = [
  { id: "k1", date: "22 Dec", text: "Proposed splitting the ledger migration into three reversible steps.", source: "This conversation" },
  { id: "k2", date: "22 Dec", text: "Said she wants to own the Q1 reliability roadmap.", source: "This conversation" },
];

export const followUpTopics: FollowUpTopic[] = [
  { id: "f1", text: "Q1 reliability roadmap ownership", why: "Open commitment from 15 Dec" },
  { id: "f2", text: "How the ledger split is going", why: "Last mentioned 18 Nov" },
  { id: "f3", text: "Anything on collaboration with Design?", why: "Evidence Gap: no Evidence on collaboration since Oct" },
];

export const evidenceGap = {
  text: "No Evidence on collaboration or communication since 14 Oct. Your 1on1 notes for Maya have been only about delivery for 9 weeks.",
};

export const activity: Week[] = [
  { week: "19 Oct", prs: 5, reviews: 8, jira: 4 },
  { week: "26 Oct", prs: 6, reviews: 7, jira: 5 },
  { week: "2 Nov", prs: 4, reviews: 9, jira: 4 },
  { week: "9 Nov", prs: 5, reviews: 8, jira: 6 },
  { week: "16 Nov", prs: 6, reviews: 10, jira: 5 },
  { week: "23 Nov", prs: 5, reviews: 7, jira: 4 },
  { week: "30 Nov", prs: 4, reviews: 8, jira: 5 },
  { week: "7 Dec", prs: 1, reviews: 2, jira: 1 },
  { week: "14 Dec", prs: 0, reviews: 1, jira: 0 },
  { week: "21 Dec", prs: 1, reviews: 1, jira: 1 },
];

export const activityChange = {
  from: "7 Dec",
  text: "Merged PRs, reviews and resolved Jira issues dropped sharply against Maya's own baseline from the week of 7 Dec.",
};

export const conversationTurns = [
  { who: "em", text: "Prep my 1on1 with Maya on Tuesday." },
  { who: "ai", text: "Here is what I have for Maya since your last 1on1 on 15 Dec. Two open threads, one Evidence Gap and one Activity Change you haven't explained yet." },
  { who: "em", text: "She told me today she'd split the ledger migration into three reversible steps, and she wants to own the Q1 reliability roadmap." },
  { who: "ai", text: "I've proposed two Candidate Evidence items from that. Confirm the ones you want to keep." },
];

export const reviewDraft = `Maya Ortiz — H2 Review (draft)

Impact
Maya shipped the retry queue redesign two weeks ahead of plan (2 Dec, PR #812) and led the incident review for the payments outage, including the follow-up plan (15 Dec).

Growth
She mentored Sam Lee through his first on-call shift (Feedback from Sam Lee, 9 Dec).

Areas to develop
The ledger split design review slipped and was flagged a day late (18 Nov).

[No Evidence on collaboration with Design this cycle. Add Evidence or remove this section.]`;
