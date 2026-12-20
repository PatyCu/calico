# v1 scope

v1 helps one EM carry out Performance Management (see [GLOSSARY](../GLOSSARY.md)). The AI gathers data, highlights and reads the work; it never states a verdict on a Direct and never writes the Assessment. The MVP runs on a personal laptop with a personal Anthropic API key and made-up Directs only. Order and completion live in [PROGRESS](../PROGRESS.md); rationale lives in the [wayfinder map](https://github.com/PatyCu/calico/issues/1).

## M1: Performance Management MVP

| Capability | Definition | Decided in |
|---|---|---|
| Model replies | Conversations get real replies through an Anthropic Messages adapter configured by base URL, key and model. | [#5](https://github.com/PatyCu/calico/issues/5) |
| Conversation history | Conversations persist on the laptop and can be reopened. | [#7](https://github.com/PatyCu/calico/issues/7) |
| Directs | The EM creates Directs and sees each on a minimal Direct page listing their Evidence and Activity. Deleting a Direct hard-deletes everything about them. | [#4](https://github.com/PatyCu/calico/issues/4), [#5](https://github.com/PatyCu/calico/issues/5) |
| Direct-focused conversation | A chip ties a conversation to one Direct for its whole life. Prep, Candidate Evidence and the Dossier appear as cards in the thread. | [#7](https://github.com/PatyCu/calico/issues/7) |
| Agent runtime and internal tools | The model calls Calico's own tools, behind contracts that can later carry inbound and outbound MCP. | [#5](https://github.com/PatyCu/calico/issues/5) |
| Evidence capture | The AI proposes Candidate Evidence; only the EM confirms or discards it. Feedback is attributed to its source. Evidence can be hard-deleted. | [#4](https://github.com/PatyCu/calico/issues/4) |
| Performance Framework | The EM attaches the company's framework as one plain document that conversations and the Dossier can cite. | [#8](https://github.com/PatyCu/calico/issues/8) |
| Dossier | The AI organises Insights by Competency and Workstream, each citing Evidence, so the EM can write the Assessment; the EM copies what they need into the HR tool. | [#7](https://github.com/PatyCu/calico/issues/7) |
| Evidence Gaps | Calico flags where the EM's record about a Direct is thin or breaks pattern. | [#6](https://github.com/PatyCu/calico/issues/6) |
| Follow-up Topics and Prep | The AI proposes Follow-up Topics from Evidence Gaps, Activity Changes and open commitments, and shows them with the rest of Prep when a Direct-focused conversation opens. | [#7](https://github.com/PatyCu/calico/issues/7), [#8](https://github.com/PatyCu/calico/issues/8) |
| Jira and GitHub Activity | Read-only official MCP servers supply each Direct's weekly Activity, after the EM maps the Direct's identities. About 10 weeks are backfilled at setup, then only new weeks are fetched. | [#3](https://github.com/PatyCu/calico/issues/3), [#6](https://github.com/PatyCu/calico/issues/6) |
| Activity Changes | A per-Direct chart flags sharp changes against the Direct's own baseline; the EM explains them with a Context Label, and they join Prep. | [#6](https://github.com/PatyCu/calico/issues/6) |
| Observability and security review | Enough logging to diagnose the MVP, and a review against [security](security.md) before real use. | [#5](https://github.com/PatyCu/calico/issues/5) |

Directs, Evidence, Follow-up Topics, weekly Activity and Context Labels are first-class records stored on the laptop, not derived from conversation history.

## Later milestones

| Capability | Milestone |
|---|---|
| Company deployment: real data through a company model gateway, set up by configuration, with authentication | M2 |
| Additional model providers (OpenAI, Google, local open-weight models), user skills, permission-controlled tools, inbound MCP | M3 |
| Artifact library, then artifact versioning | M4 |
| Calibration prep, once real Evidence has accumulated | M7 |
| Importing past 1on1 notes | A later effort (a v2 must) |

## Out

- Multiple EMs or users, and org-level access control.
- Writing back to HR tools; Copy is the only export.
- The AI suggesting ratings or ranking Directs, or comparing Directs.
- Verdicts on a Direct (ability, performance standing, potential, character) and signals that place a Direct at a level. Insights read the work, never the person. Also AI-judged conflicts between sources and AI-judged changes in tone.
- PIPs.
- Counts as Evidence.
- Running Calico inside the Claude app.
- Structured competencies parsed from the Performance Framework.
- Changing a conversation's Direct mid-conversation.
