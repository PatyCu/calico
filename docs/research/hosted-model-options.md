# Research: Which hosted model options keep data about Directs under a proper boundary?

Ticket: [#10](https://github.com/PatyCu/calico/issues/10). Researched 2026-12-13 against primary sources (provider docs, DPAs, terms and pricing pages). It builds on [#2](https://github.com/PatyCu/calico/issues/2) ([findings](https://github.com/PatyCu/calico/blob/research/claude-enterprise-api-access/docs/research/claude-enterprise-api-access.md)) and does not repeat its Anthropic detail. Models on the EM's laptop are out of scope (see #9). Anything a source does not state is marked **Unverified** or **Inference**.

"Proper boundary" here means: a company contract and DPA (not terms the EM accepts personally), no training on content, zero or bounded retention with no human review by default, a known processing region, and a company admin who controls access.

## Answer

Three options give a proper boundary. A company admin has to provision each of them; an EM cannot get any of them alone.

1. **Claude on Amazon Bedrock in a company AWS account** is the strongest default. The customer can set `data_retention_mode=none` and enforce it with an SCP. AWS is the processor, nothing is shared with Anthropic, and an EU geographic inference profile keeps processing in the EU.
2. **Claude API through a company Console org with ZDR** gives the newest models and features. Anthropic is the processor. ZDR depends on the Anthropic account team, and there is no EU-only processing (inference geo is only `us` or `global`).
3. **Azure OpenAI (models sold by Azure) in a company Azure subscription** gives a Microsoft DPA and an EU Data Zone. By default Microsoft can keep flagged prompts for human review, though. Turning that off needs Limited Access approval, and for models released on or after 1 November 2026 that option is being withdrawn.

Two options work with conditions:

- **Claude on Vertex AI (Google managed)** behaves like Bedrock for standard Opus, Sonnet and Haiku, with an EU multi-region endpoint.
- **Mistral** is EU-hosted on `api.eu.mistral.ai`, but under its DPA Mistral is a *controller* for training and abuse monitoring unless the company opts out and gets ZDR approved.

**Open-weight models in a company cloud account** have the tightest boundary, but they cost the most to run per EM, and model quality for Calico's work is unproven (see #9). Serverless open-weight models on Bedrock are a cheap middle ground under the same Bedrock retention controls.

**Claude in Microsoft Foundry** is not a Microsoft-processed option: Anthropic is the seller and processor, and it offers no EU data zone.

## Comparison

Prices are USD list prices on 2026-12-13. "Rough cost" assumes a heavy month for one EM: 2M input and 0.2M output tokens, without caching discounts (**Inference**, not measured).

| Option | Processor / terms | Training | Retention and human review | Region control | Admin must provision | EM alone? | Rough cost / EM / month |
|---|---|---|---|---|---|---|---|
| **Claude API, company Console org + ZDR** | Anthropic; Commercial Terms + DPA | No | 30 days by default; ZDR per org via account team (Messages and token counting only); flagged content up to 2 years | `inference_geo` `us` or `global` only; workspace geo `us` only. **No EU** | Console org (ideally merged under the Enterprise parent), Calico workspace, ZDR request (#2) | Personal org only, without ZDR. Not suitable | Sonnet 5.5 ≈ $6; Opus 5.5 ≈ $12; Haiku 5.5 ≈ $0.30 |
| **Claude on Amazon Bedrock** | AWS; AWS terms + Bedrock third-party model terms | No (see note) | `none` = nothing written to durable storage; enforceable by SCP. Fable 5.x require `aws_review` (up to 30 days, AWS review) | Region or geographic (e.g. EU) inference profiles; global is ~10% cheaper | Enable models, set `data_retention_mode=none`, IAM role for Calico, optional SCP | No (needs a company AWS account) | As Claude API list price; regional premium 10% (**Unverified** exact Bedrock rates) |
| **Claude on Vertex AI (Google managed)** | Google; Google Cloud terms | No, without permission | Opus, Sonnet and Haiku: no 30-day abuse logging. Fable, Mythos and CVP models logged up to 30 days. Disable caching per project | Regional (e.g. `europe-west1`) or `eu` multi-region endpoint (Claude 4.7+) | Enable models in a company project, service account, confirm caching off | No | As Claude list price + 10% regional premium (**Unverified** exact Vertex rates) |
| **Azure OpenAI / Foundry models sold by Azure** | Microsoft; Product Terms + Microsoft DPA | No | Abuse-flagged samples may be stored and human-reviewed (EEA reviewers for EEA deployments). Modified abuse monitoring needs Limited Access approval and is being withdrawn for models released from 2026-11-01. Responses API and stored completions keep state unless disabled | Regional, EU Data Zone (EU member states), or Global | Azure subscription, Foundry resource, deployment, Entra/managed identity, apply for modified abuse monitoring | No | GPT-5 EU Data Zone ≈ $5 (**Unverified**: from a non-English Azure price page) |
| **Claude in Microsoft Foundry** | **Anthropic** (seller and processor); Anthropic terms, billed via Azure Marketplace | No (Anthropic terms) | Per Anthropic DPA and Commercial Terms; ZDR **Unverified** on this path | Hosted on Azure: Global or US Data Zone. Hosted on Anthropic: Global. **No EU** | Azure Marketplace offer accepted on the billing account, deployment | No | As Claude API list price (CCU billing) |
| **Mistral (La Plateforme / Studio), EU endpoint** | Mistral (France); Terms + DPA (effective 2026-07-27). Mistral is a *controller* for training and abuse monitoring | Pay-as-you-go: on unless opted out ("right to opt out at any time"); Free mode may train | Default API retention **Unverified** (not stated in docs). ZDR at Mistral's discretion for stateless calls, pay-as-you-go only | `api.eu.mistral.ai` keeps inference in the EU/EFTA (1.1x price); control-plane data not guaranteed regional | Company pay-as-you-go org, training opt-out, ZDR request, DPA acceptance | Technically yes, but the same problem as a personal Console org | Mistral Large 4 ≈ $1.85 (EU ×1.1 ≈ $2) |
| **Open weights, serverless on Bedrock** (gpt-oss, Qwen3, Mistral Large 3, etc.) | AWS; Bedrock terms | No | Same Bedrock `data_retention_mode` controls | As Bedrock | As Bedrock | No | Cents to a few dollars (**Unverified**: per-model prices not fetched) |
| **Open weights, self-hosted** (e.g. vLLM on EC2/GKE/Azure GPU VM) | Company is the operator; only the cloud IaaS DPA applies | No | Whatever Calico's own deployment logs | Any region the company picks | GPU quota, VM/cluster, private networking, patching, model updates | No | Dominated by GPU uptime, roughly hundreds of dollars or more a month always-on (**Unverified**: EC2 GPU prices not retrieved) |

## Findings by option

### Claude API through a company Console org (builds on #2)

- Data terms, ZDR scope, Covered Models and admin steps are in the [#2 findings](https://github.com/PatyCu/calico/blob/research/claude-enterprise-api-access/docs/research/claude-enterprise-api-access.md). Nothing found here contradicts them.
- **New: no EU residency.** `inference_geo` accepts only `"global"` (default) and `"us"`. Workspace geo (storage at rest) is only `"us"`. Admins can restrict geos per workspace with `allowed_inference_geos`. Source: [Data residency](https://platform.claude.com/docs/en/manage-claude/data-residency)
- **Pricing (2026-12-13):** Opus 5.5 $4 / $20, Sonnet 5.5 $2 / $10, Haiku 5.5 $0.10 / $0.50 per MTok input/output (Haiku 5.5 under 100k-token prompts). US-only inference is 1.1x. Claude 4.7+ tokenizer produces ~30% more tokens. Source: [Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- "Claude Platform on AWS" and "Claude Models on Google Cloud (Anthropic managed)" are Anthropic-operated and billed through a marketplace. They do not change the processor (still Anthropic) and their workspace geo is fixed to `us`. Same sources.

### Claude on Amazon Bedrock

- Retention is set per Region at account or project level. `none`: "No request or response data is written to durable storage by AWS or shared with the model provider." The page also says "Amazon Bedrock does not share your content with model providers for any current mode." An SCP can deny any mode other than `none` across the organization. Source: [Bedrock data retention](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html)
- Claude Fable 5, 5.1 and 5.2 require `aws_review`: prompts and completions are kept within AWS for up to 30 days and may be reviewed by AWS. Claude models released before Fable 5 have no retention change. Opus 4.8 is the example given as allowing `none`. Same source. **Unverified:** whether Opus 5.5 and Sonnet 5.5 allow `none`. Check each model's `allowed_modes` with `GET /v1/models/{model}`.
- Model providers have no access to Bedrock's model deployment accounts, logs, prompts or completions. Source: [Bedrock data protection](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html)
- Geographic cross-Region inference (US, EU, APAC) keeps processing within the geography. Global profiles route worldwide and cost about 10% less. CloudTrail records the region that served each request. Source: [Cross-Region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)
- Training: see #2. The no-training statement was not on the fetched user-guide pages (**Unverified** verbatim).
- Bedrock also serves open-weight models fully managed (gpt-oss-120b/20b, Qwen3, Mistral Large 3, Kimi, DeepSeek and others, added in batches during 2025-2026). Sources: [AWS: 18 open-weight models](https://aws.amazon.com/blogs/aws/amazon-bedrock-adds-fully-managed-open-weight-models/), [Model access](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html). **Unverified:** EU-region availability for each model.

### Claude on Vertex AI (Google managed)

- No training without permission. Standard Opus, Sonnet and Haiku (without CVP) have no 30-day abuse logging. Fable, Mythos and CVP models are logged for up to 30 days by default. Claude prompt caching is opt-in per request, and blocking it project-wide needs a support request. Source: [Vertex AI zero data retention](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/vertex-ai-zero-data-retention)
- Claude 4.7+ models support multi-region endpoints, including `eu` (`aiplatform.eu.rep.googleapis.com`), which excludes the UK and Switzerland. Single regions such as `europe-west1` are listed for some models. Sources: [Partner models](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/partner-models/use-partner-models), [Data residency](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/learn/data-residency). **Unverified:** the exact model-by-region matrix, and whether multi-region endpoints are GA or preview (Google's blog says both).

### Azure OpenAI and Foundry models sold by Azure

- Prompts and completions are not available to OpenAI or other providers, and not used to train foundation models without permission. Processing follows the Microsoft Products and Services DPA. Source: [Data, privacy, and security for models sold by Azure](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy) (change log entry 2026-11-17)
- Region: standard deployments process within the chosen geography. "DataZone" deployments in an EU resource may process in any EU member state. "Global" may process anywhere. Data at rest stays in the resource's geography. Same source.
- Stateful features (Responses API stored history, Assistants threads, stored completions, Files, Batch) store data in the customer's Foundry resource until deleted. Calico should call it statelessly (`store=false`) and keep conversation state in its own backend. Same source.
- **Abuse monitoring is the main gap.** Flagged prompts and completions may be stored and reviewed by humans (EEA-located reviewers for EEA deployments). Modified abuse monitoring removes storage and human review, but only for customers who meet Limited Access criteria and are approved. Automated review continues. Source: [Abuse monitoring](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/abuse-monitoring)
- **Change announced 2026-11-17:** modified abuse monitoring stays for models released before 1 November 2026 under existing approvals. For models released on or after that date it "will no longer be available", from a date still to be announced, with at least 30 days' notice. Same sources. So a ZDR-like Azure boundary may only hold for older models.
- **Unverified:** current EU Data Zone availability for the newest GPT models (only community Q&A found), and Data Zone prices (the English Azure price page rendered no figures).

### Claude in Microsoft Foundry

- Anthropic is "the seller and operator" and "acts as an independent data processor". Anthropic's DPA and Commercial Terms govern it. Microsoft handles billing and support only. Sources: [Claude models data privacy](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/claude-models/data-privacy), [Hosting comparison](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/claude-models-hosting-comparison) (both updated 2026-11-24)
- Hosted on Azure: prompts "never leave Azure", with Global Standard or Data Zone Standard (US) only. Hosted on Anthropic: Global only, and data may leave the chosen geography. Free-trial, student, credit-based and CSP subscriptions are not supported. Same sources.
- Effectively this is the Claude API contract with Azure billing. It helps only if the company buys through an Azure commitment (MACC-eligible). **Unverified:** whether an existing Anthropic ZDR arrangement applies here.

### Mistral

- **DPA (effective 2026-07-27):** the customer is controller and Mistral is processor, but Mistral also acts as controller for model training, abuse monitoring and usage analytics. Training happens "unless Customer is or has opted-out of training". API abuse monitoring applies except when ZDR is active. Transfers rely on adequacy decisions or SCCs. Source: [Mistral DPA](https://legal.mistral.ai/terms/data-processing-addendum)
- Training: Studio Free mode may train on inputs and outputs. Pay-as-you-go customers can opt out at any time. Source: [Do you use my data to train?](https://help.mistral.ai/en/articles/323757-do-you-use-my-user-data-to-train-your-artificial-intelligence-models). **Inference:** treat opt-out as mandatory.
- ZDR: "available only with pay-as-you-go and only for stateless API calls", on request, approved "at our discretion". It covers chat completions, responses, embeddings and similar, but not Agents, Batch, Files or Conversations, nor Labs or Public Preview models. Sources: [ZDR docs](https://docs.mistral.ai/admin/monitor-comply/zero-data-retention), [ZDR help article](https://help.mistral.ai/en/articles/347612-can-i-activate-zero-data-retention-zdr)
- Region: `api.eu.mistral.ai` processes in EU/EFTA data centres at 1.1x list price. The global endpoint has no committed location. Regional inference "does not provide regional storage for all control-plane data". Function calling is the only tool supported regionally. Source: [Regional inference](https://docs.mistral.ai/inference/regional-inference)
- Pricing: Mistral Large 4 $0.70 / $2.10, Mistral Small 4 $0.15 / $0.60 per MTok. Source: [Mistral pricing](https://docs.mistral.ai/inference/pricing)
- **Unverified:** default API retention without ZDR. No Mistral doc fetched states a number; the "30 days" figure appears only on third-party sites.

### Open-weight models self-hosted in a company cloud account

- The boundary is the tightest of all options: no model provider is involved, and retention is whatever Calico's own deployment does. The trade-offs are operational: GPU quota, a private endpoint, patching, model upgrades, and an always-on cost unless the endpoint scales to zero. A 70B-class or larger MoE model needs at least one 48 GB GPU (for example an L40S on EC2 G6e). Source: [EC2 G6e](https://aws.amazon.com/ec2/instance-types/g6e/). **Unverified:** hourly prices, which were not retrieved.
- **Inference:** for one EM, serverless open-weight models on Bedrock (or Vertex Model Garden MaaS) give nearly the same boundary as self-hosting, under the cloud provider's DPA, at token prices and without operations work. Self-hosting is worth it only if the company forbids even its cloud provider's managed AI services.

## Fit with Calico

**Model capability.** Every option can return structured output and supports function calling. Calico's v1 tasks (proposing Candidate Evidence and drafting Reviews from the EM's notes) are long-context reasoning and writing work. The current Claude, GPT and Mistral Large models are general frontier models suited to it. **Unverified:** no option was benchmarked on Calico prompts here. Open-weight quality is the subject of #9, and the same evaluation set should be reused for any hosted open-weight model.

**Tools and MCP.** Calico should be the MCP client itself and map MCP tools onto each provider's own function-calling format behind its adapter. Provider-side MCP features fall outside ZDR on Anthropic ([#2](https://github.com/PatyCu/calico/blob/research/claude-enterprise-api-access/docs/research/claude-enterprise-api-access.md)) and on Mistral (Agents are stateful). They would also add a second outbound destination that the security rules would have to approve. Mistral's EU endpoint supports only function calling as a tool. That is all Calico needs. (**Inference**)

**Thin adapter** ([architecture](../architecture.md)). Three request shapes cover every option:

- the Anthropic Messages shape: Claude API, Bedrock `bedrock-mantle`, Vertex and Foundry Claude;
- the OpenAI Chat Completions or Responses shape: Azure OpenAI, Mistral (similar but not identical), and vLLM self-hosting;
- the Bedrock Converse API.

So the existing plan, "begin with OpenAI behind a thin adapter", can stay. The provider choice then comes down to an endpoint, credentials and a model ID, plus a per-provider capability flag for `store=false` or ZDR-safe features. **Inference:** exact Bedrock and Vertex request shapes for Claude were not re-checked here.

**Outbound destinations** ([security](../security.md)). Each option is one backend-only HTTPS destination:

- `api.anthropic.com`
- a regional `bedrock-runtime.<region>.amazonaws.com` (or `bedrock-mantle`)
- `<region>-aiplatform.googleapis.com` or `aiplatform.eu.rep.googleapis.com`
- `<resource>.openai.azure.com` (or the Foundry endpoint)
- `api.eu.mistral.ai`

Credentials stay server-side: an API key, an IAM role, a service account or a managed identity. The cloud options can also use private networking (AWS PrivateLink and equivalents). Calico should pin the region or endpoint in server config and never accept it from request input.

## Recommendation

1. Ask which cloud the company already has a DPA and an admin team for. That usually decides the option.
2. If AWS: Bedrock Claude, EU geographic profile, `data_retention_mode=none` enforced by SCP, on a model whose `allowed_modes` include `none`. Avoid Fable 5.x.
3. If an Anthropic relationship exists and EU processing is not required: a company Console org with ZDR (#2).
4. If only Azure: Azure OpenAI in an EU Data Zone, stateless calls. Apply for modified abuse monitoring and get legal sign-off on the human-review fallback, given the 2026-11-01 change.
5. Do not use Mistral unless the company signs up, opts out of training and gets ZDR approved. Do not use Claude in Foundry where Anthropic as processor or EU-only processing is a problem.

## Open questions (unverified or contract-dependent)

- Which cloud and AI agreements (AWS, GCP, Azure, Anthropic, Mistral) the company already has, and whether its DPAs cover performance-review data about employees.
- Whether Opus 5.5 and Sonnet 5.5 allow `none` on Bedrock, and which Claude models are available in EU profiles or regions.
- Mistral's default API retention without ZDR.
- The date Microsoft ends modified abuse monitoring for newer models, and what replaces it.
- Exact Bedrock, Vertex, Azure Data Zone and GPU prices (the figures above are list-price estimates).
- Whether company policy requires EU-only processing. If so, the Claude API and Claude in Foundry drop out.
