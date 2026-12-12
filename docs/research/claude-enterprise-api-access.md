# Research: Can Calico use Claude under the company's Claude Enterprise agreement?

Ticket: [#2](https://github.com/PatyCu/calico/issues/2). Researched 2026-12-12 against primary sources only (Anthropic docs, help center, privacy center and legal terms; AWS and Google Cloud docs). Anything not stated by a source is marked **Unverified** or **Inference**.

## Answer

Not automatically. Claude Enterprise is the claude.ai product (web, desktop, mobile, Claude Code, Cowork). A custom app like Calico calls the Claude API, which Anthropic treats as a separate product with its own organization (the Claude Console), API keys and billing. The API sits under the Commercial Terms of Service and the Data Processing Addendum, and it gives the same baseline protections: no training on customer content and a DPA. Zero data retention (ZDR) is a separate arrangement that the company's Anthropic account team has to enable for each organization. So to get Calico "under the company agreement", a company admin needs to provision (or link) a company Console organization, ideally under the same parent organization as the Enterprise plan. Bedrock or Vertex through the company's cloud account is the alternative. An individual EM can sign up for a Console account alone, but that organization would not be the company's.

## 1. Does Claude Enterprise include API access for a custom app?

- **Separate products.** The help center says "Claude paid plans and the Console are separate products" and that a Claude account (including Enterprise) and a Console account with the same email "will operate independently." Source: [Can I have a Claude account and a Console account?](https://support.claude.com/en/articles/8987223-can-i-have-a-claude-account-and-a-console-account)
- **Billed separately.** The Claude API "is billed separately" from paid plans, and API use needs separate Console access. Source: [Why is Claude API usage billed separately from my paid Claude plan?](https://support.claude.com/en/articles/9876003-i-have-a-paid-claude-subscription-pro-max-team-or-enterprise-plans-why-do-i-have-to-pay-separately-to-use-the-claude-api-and-console). The monthly API credits bundled with Max, Ultra and Team are not available on Enterprise. Source: [Monthly API credits for Max, Ultra, and Team plans](https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans) (seen in search results only, not fetched: **Unverified** detail).
- **Enterprise seat scope.** The seat fee "gives each person access to Claude on web, desktop, and mobile, plus Claude Code and Cowork", and usage is "billed separately at standard API rates". Being billed *at API rates* is not the same as having API access: the article does not say that custom-app API calls fall under Enterprise billing. Sources: [How am I billed for my Enterprise plan?](https://support.claude.com/en/articles/11526368-how-am-i-billed-for-my-enterprise-plan), [What is the Enterprise plan?](https://support.claude.com/en/articles/9797531-what-is-the-enterprise-plan)
- **Contract.** The Commercial Terms cover "Anthropic API keys" and other offerings that reference them (effective June 17, 2025). Source: [Commercial Terms of Service](https://www.anthropic.com/legal/commercial-terms)
- **Linking orgs.** A Console organization can be merged under an existing Team/Enterprise *parent organization* ("If you already have a Team or Enterprise parent, an Owner there can initiate a merge"), which centralizes SSO and verified domains. Sources: [Set up single sign-on (SSO)](https://support.claude.com/en/articles/13132885-set-up-single-sign-on-sso), [Important considerations before enabling SSO and JIT/SCIM provisioning](https://support.claude.com/en/articles/10276682-important-considerations-before-enabling-single-sign-on-sso-and-jit-scim-provisioning) (the merge wording comes from the second article via search results; **Unverified** verbatim).
- **Unverified:** whether the company's *negotiated* Enterprise order form also covers API usage. The public docs can't answer this; it depends on the contract. Ask the company's Anthropic account team or legal/procurement.

## 2. Data protections by path

| Path | Training on content | Default retention | ZDR option | Who is processor |
|---|---|---|---|---|
| Claude API (Console org) | No (Commercial Terms) | Inputs and outputs deleted within 30 days | Yes, per organization, enabled by the Anthropic account team (sales) | Anthropic |
| Claude Platform on AWS / Claude on Google Cloud (Anthropic managed) | As the first-party API | As the first-party API | On request through the Anthropic account rep | Anthropic |
| Amazon Bedrock | No (AWS) | Per-Region/project `data_retention_mode`; `none` = ZDR for models that allow it | Configurable by the customer for most Claude models; some models require retention | AWS |
| Vertex AI / Gemini Enterprise Agent Platform (Google managed) | No, without prior permission (Google) | Standard Opus/Sonnet/Haiku: no 30-day abuse-monitoring logging; "Advanced AI" models logged up to 30 days | Defined by Anthropic; needs EFS enrollment for the logged models | Google |
| Claude Enterprise app (claude.ai) | No | The org's custom retention policy | Not ZDR-eligible (except Claude Code on Enterprise) | Anthropic |

### Anthropic API

- **No training.** "Anthropic may not train models on Customer Content from Services", and data "will be processed in accordance with the Anthropic Data Processing Addendum." Source: [Commercial Terms](https://www.anthropic.com/legal/commercial-terms). Privacy center: by default Anthropic won't use inputs or outputs from commercial products (Claude for Work, the Anthropic API) to train models, unless the user submits feedback (feedback is kept for up to 5 years). Source: [Is my data used for model training?](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training)
- **Default retention.** "We automatically delete inputs and outputs on our backend within 30 days of receipt or generation", unless agreed otherwise (ZDR). Usage-policy-flagged content may be kept up to 2 years, and classifier scores up to 7 years. Source: [How long do you store my organization's data?](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)
- **ZDR (Legacy ZDR).** Prompts and responses are not stored at rest after the response returns. "ZDR is enabled per organization; each new organization requires ZDR to be enabled separately by your account team." Request it through sales. It covers the Messages and Token Counting APIs for eligible features. Source: [API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)
  - **Not covered:** Console/Workbench usage, Batches API (29-day), Files API, code execution, MCP connector, Agent Skills, Managed Agents (except self-hosted), and message threads. The API does not block these; using them takes that data outside ZDR.
  - **Covered Models** (the Fable 5.x and Mythos 5.x families) require 30-day retention and are not available under Legacy ZDR. The newer Enterprise Frontier Safeguards (EFS ZDR, beta) can enable them.
  - **Always retained:** flagged content (up to 2 years) and legal holds, regardless of arrangement.
  - **Calico-relevant:** ZDR orgs cannot call the API from a browser (CORS rejected). Calls must go through the backend, which already matches Calico's architecture.
  - **Calico-relevant:** do not put people data into JSON schema definitions. Structured-output schemas are cached for up to 24h.
- **Claude Enterprise app itself** is "not ZDR-eligible" (Claude Code on Enterprise has a separate ZDR offering). Its retention follows the org's claude.ai retention setting. Same source.

### Amazon Bedrock

- Model providers have no access to Bedrock's model deployment accounts, "they don't have access to Amazon Bedrock logs or to customer prompts and completions." Source: [Bedrock data protection](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html)
- Retention is set per Region at the account or project level with `data_retention_mode`. `none` = "No request or response data is written to durable storage by AWS or shared with the model provider." The `default` mode may let AWS retain data for abuse prevention. Some Claude models (Fable 5.x) require `aws_review`: up to 30 days of retention within AWS, with possible human review by AWS. Older models such as Opus 4.8 allow `none`. The org can enforce `none` with an SCP. "Amazon Bedrock does not share your content with model providers for any current mode." Source: [Bedrock data retention](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html)
- **Training:** the "Bedrock doesn't use your prompts and completions to train any models" statement came from AWS pages in search results, not from the fetched user-guide pages. **Unverified** verbatim. See the [AWS Bedrock third-party model terms](https://aws.amazon.com/legal/bedrock/third-party-models/).
- The Anthropic API retention page confirms that on Bedrock "the cloud provider is the data processor".

### Google Vertex AI (now Gemini Enterprise Agent Platform)

- Google "won't use your data to train or fine-tune any AI/ML models without your prior permission or instruction."
- Claude Opus, Sonnet and Haiku (without the Cyber Verification Program) are not subject to 30-day abuse-monitoring logging. Fable, Mythos and CVP models are logged up to 30 days unless the project enrolls in Anthropic EFS.
- "Google doesn't define ZDR for these models": Anthropic does, and existing direct-API ZDR approvals do not carry over.
- Prompt caching is opt-in per request and can be disabled per project.
- Source: [Gemini Enterprise Agent Platform and zero data retention](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/vertex-ai-zero-data-retention)

## 3. What a company admin provisions vs. what an individual EM can do

**Company admin (Anthropic API path):**
- Create or approve a company Console organization at platform.claude.com, and set up billing. Only organization admins create workspaces and Admin API keys.
- Create a workspace for Calico and add the EM as Developer (or Limited Developer) so they can create a workspace-scoped API key. Sources: [Claude Console roles and permissions](https://support.claude.com/en/articles/10186004-claude-console-roles-and-permissions), [Workspaces](https://platform.claude.com/docs/en/manage-claude/workspaces), [Developer API keys](https://platform.claude.com/docs/en/manage-claude/api-keys) (role details from search summaries; **Unverified** verbatim).
- SSO for Console needs an Admin plus domain verification. The Console Identity page appears only after Sales enables SSO or a merge into the Enterprise parent org. An Enterprise Owner can initiate that merge. Source: [Set up SSO](https://support.claude.com/en/articles/13132885-set-up-single-sign-on-sso)
- Request ZDR for that specific organization through the Anthropic account team (it does not carry over from other orgs).
- **Bedrock/Vertex path:** a cloud admin enables Claude models in a company AWS account or GCP project, sets `data_retention_mode=none` (Bedrock) or confirms logging/EFS status (Vertex), and grants Calico an IAM role or service account.

**Individual EM:**
- Can self-serve a personal Console account and organization, buy credits and create keys. Source: [How can I access the Claude API?](https://support.claude.com/en/articles/8114521-how-can-i-access-the-claude-api)
- **Inference:** that organization would sit under the click-through Commercial Terms and DPA, accepted by the EM, not under the company's negotiated Enterprise agreement. It would have no ZDR (ZDR needs the sales/account team) and no link to the company's SSO or parent org. Whether an employee may accept those terms on the company's behalf, or send employee performance data there, is company policy and legal, not something Anthropic docs answer. **Unverified.**
- Cannot use their Enterprise seat to obtain API keys for a custom app (separate products, see section 1).

## Recommendation for Calico

1. Ask the company's Claude Enterprise owner/admin (or the Anthropic account team) whether the Enterprise contract covers API use. If it does, ask for a Calico workspace in a Console org merged under the Enterprise parent org, with ZDR enabled.
2. If the company already runs AWS or GCP, Bedrock with `data_retention_mode=none` on a non-Covered Claude model is a strong alternative that an internal cloud admin can provision, often without a new Anthropic contract.
3. Either way, design for ZDR: backend-only calls, Messages API only (no Batches, Files, code execution or MCP connector), no sensitive data in JSON schemas, and avoid Covered Models (Fable/Mythos) unless 30-day retention is acceptable.
4. Do not send real people data through a personally created Console org before legal/HR approval.

## Open questions (unverified)

- Does the company's Enterprise order form include API usage or a shared DPA scope?
- Has the company already got a Console org or ZDR arrangement?
- Does company data-classification policy allow performance-review data on any of these paths?
