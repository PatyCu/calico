# Local models for v1 Performance Management

Research for [#9](https://github.com/PatyCu/calico/issues/9). Sources were read on 13 December 2026. Local model releases move fast, so recheck the model cards before acting on this.

## Answer

Partly. A current open-weight model of 27–35B parameters, running on a MacBook Pro with 48 GB or more, can plausibly do the four v1 jobs. Those jobs are proposing Candidate Evidence, summarising Jira and GitHub threads, drafting a Review, and calling tools. Expect noticeably weaker results than hosted frontier models on long inputs and long tool loops. No public benchmark measures these jobs directly. The only way to know is a small evaluation on synthetic data about Directs (see [Next step](#next-step)).

- **Model candidates:** Qwen3.6-35B-A3B, Gemma 4 26B A4B and Gemma 4 31B; Qwen3.8-27B; and gpt-oss-20b as a 16–24 GB fallback. Qwen4-35B-A3B arrived this week and is worth tracking. All are Apache 2.0.
- **Hardware:** 48 GB MacBook Pro (M5 Pro or M5 Max) as the practical floor; 32 GB works only for the 27B dense model or the smaller MoE models with short context; 16–24 GB is a fallback with clear quality loss.
- **Runtime:** Ollama (MIT), on loopback, with cloud disabled, through its OpenAI-compatible endpoint. llama.cpp `llama-server` (MIT) is the lower-level alternative.
- **Hybrid:** Credible and the recommended direction. Send data about Directs only to the local model, and send everything else to a hosted model under the company agreement. Routing must be decided by the data, not left to the model.

## Candidate models

All figures come from the vendors' own model cards. They are self-reported and not independently verified.

| Model | Shape | Context | Local download (Ollama) | Licence | Notes |
|---|---|---|---|---|---|
| Qwen3.6-35B-A3B (Apr 2026) | MoE, 35B total, 3B active | 262K native | 23 GB (`qwen3.6:35b`) | Apache 2.0 | MCP-Atlas 62.8, MCPMark 37.0, TAU3-Bench 67.2 [1] |
| Gemma 4 31B | Dense, 30.7B | 256K | 19–20 GB (`gemma4:31b`) | Apache 2.0 | Tau2 76.9%, MRCR v2 128K 66.4% [2] |
| Gemma 4 26B A4B | MoE, 25.2B total, 3.8B active | 256K | 16–19 GB (`gemma4:26b`) | Apache 2.0 | Tau2 68.2%, MRCR v2 128K 44.1% [2] |
| Qwen3.8-27B (Aug 2026) | Dense, 27B | 262K native, 1M with YaRN | 18 GB (`qwen3.8:27b`) | Apache 2.0 | IFBench 79.5; agent benchmarks are mostly coding and computer use [3][4] |
| Qwen4-35B-A3B (Dec 2026) | MoE, 35B total, 3B active, plus 20B n-gram embedding | 1M native | 36–37 GB (`qwen4`) | Apache 2.0 | Too new to judge; the card reports no tool-calling scores [5][6] |
| gpt-oss-20b (Aug 2025) | MoE, 21B total, 3.6B active, MXFP4 | 128K | 14 GB (`gpt-oss:20b`) | Apache 2.0 | Runs "within 16GB of memory"; requires the harmony format [7][8] |
| Gemma 4 12B | 12B | 256K | 7.7–8.0 GB (`gemma4:12b`) | Apache 2.0 | Tau2 69.0%, MRCR v2 128K 43.4% [2] |

Fit to the v1 jobs:

- **Tool calling (MCP).** Qwen3.6-35B-A3B reports the strongest MCP-specific scores. On its card it beats Gemma 4 31B on MCP-Atlas (62.8 vs 57.2) and MCPMark (37.0 vs 18.1) [1]. Gemma 4 31B leads on Tau2 within its own family [2]. Tool calling works reliably only with each model's own chat template and parser: `qwen3_coder` for Qwen and harmony for gpt-oss [1][7][9].
- **Summarising long Jira and GitHub threads.** Long-context recall is where size matters most. On Gemma 4's 8-needle 128K retrieval test, 31B scores 66.4% against 43–44% for 12B and 26B A4B [2]. Qwen cards report no long-context recall scores [1][3][5].
- **Candidate Evidence and Review drafting.** These need instruction following and calibrated, non-judgemental wording. No public benchmark covers them. Only Qwen3.8-27B reports an instruction-following score (IFBench 79.5) [3].

### Where quality falls off

Gemma 4 is the only family with one benchmark table across all its sizes [2]:

| Size | Tau2 (agentic tool use) | MRCR v2 128K (long-context recall) | MMLU Pro |
|---|---|---|---|
| E4B | 42.2% | 25.4% | 69.4% |
| 12B | 69.0% | 43.4% | 77.2% |
| 26B A4B | 68.2% | 44.1% | 82.6% |
| 31B | 76.9% | 66.4% | 85.2% |

Agentic tool use collapses below about 12B. Long-context recall holds up only at the 31B dense size. For Calico, this means models under about 12B are unsuitable. Mid-size models handle short tool loops but miss details in long threads. Expect Reviews built from many months of Evidence to need chunking or retrieval rather than one long prompt.

## Hardware

Current MacBook Pro options [10]:

| Chip | Unified memory | Memory bandwidth |
|---|---|---|
| M6 (14-inch) | 16, 24, 32 GB | 153 GB/s (16 GB), 170 GB/s (24/32 GB) |
| M5 Pro | 24, 48, 64 GB | 307 GB/s |
| M5 Max | 36 GB (32-core GPU); 48, 64, 128 GB (40-core GPU) | 460 GB/s; 614 GB/s |

- **Memory needed** = weights (the download sizes above) + KV cache for the context in use + macOS and the EM's other apps. Ollama's MLX engine announcement asks for "more than 32GB of unified memory" [11].
- **Context default trap.** Ollama sets context from GPU memory: 4K under 24 GiB, 32K for 24–48 GiB, 256K from 48 GiB. It recommends at least 64K for agents [12]. Calico must set `num_ctx` or `OLLAMA_CONTEXT_LENGTH` explicitly. Otherwise long threads are silently truncated on smaller machines.
- **Speed.** Ollama's MLX preview measured Qwen3.5-35B-A3B (3B active) at 1810 tok/s prefill and 112 tok/s decode with NVFP4. It did not name the chip [11]. MoE models with 3–4B active parameters are much faster than dense ones. A rough upper bound for a dense 27B model at about 18 GB is bandwidth divided by weight size: about 9 tok/s on M6 and about 17 tok/s on M5 Pro. This is my estimate and was not measured.
- **Practical tiers.**
  - 16–24 GB: gpt-oss-20b or Gemma 4 12B, with short context.
  - 32–36 GB: Qwen3.6-35B-A3B, Gemma 4 26B/31B or Qwen3.8-27B, with modest context.
  - 48–64 GB: any candidate above except Qwen4, with 64K+ context.
  - 64 GB+: Qwen4-35B-A3B.

## Runtimes

| Runtime | Licence | API | Tool calling | Fit |
|---|---|---|---|---|
| Ollama v0.40.22 (5 Dec 2026) | MIT [13] | Native `/api/chat`; OpenAI-compatible `/v1/chat/completions`, `/v1/responses` (stateless), `/v1/embeddings` at `localhost:11434` [14] | Yes, including parallel and streaming calls [15]; `tool_choice` unsupported [14] | Best fit: stable OpenAI-shaped API, MLX engine on Apple silicon [11], JSON-schema structured output via `format` [16] |
| llama.cpp `llama-server` (build b13171, 11 Dec 2026) | MIT [17] | OpenAI-compatible | With `--jinja`; native handlers for named families, generic fallback otherwise; parallel calls opt-in; aggressive KV quantization degrades tool calling [9] | Good fallback with more control; more operational work |
| LM Studio / `llmster` | Proprietary; licensed for "personal and / or internal business purposes", terms version 23 Aug 2026 [18] | OpenAI- and Anthropic-compatible, own REST API, port 1234 in examples [19] | Yes [19] | Usable, but closed source and the company is bound by its terms; needs company legal sign-off |
| mlx-lm `mlx_lm.server` v0.32.2 | MIT [20] | "Intended to be similar to the OpenAI chat API" [21] | Not documented [21] | Not suitable: "not recommended for production as it only implements basic security checks" [21] |

`docs/architecture.md` plans to begin with OpenAI behind a thin adapter. Ollama's OpenAI-compatible endpoint means the same adapter can target a local model by configuration (base URL and model name). The adapter's capability discovery must still report the gaps: no `tool_choice`, and only stateless Responses [14].

## Reaching it safely

These steps apply the rules in `docs/security.md`:

- **Outbound destination.** Add one more server-configured destination: the local runtime on loopback (`127.0.0.1:11434`). Never take it from request input. Reject redirects and apply timeouts, as for `BACKEND_URL`. Ollama binds `127.0.0.1:11434` by default. Do not set `OLLAMA_HOST` to `0.0.0.0` [22].
- **Turn cloud off.** Ollama can run `:cloud` models, and their "inference runs on Ollama's cloud service" [23]. Set `OLLAMA_NO_CLOUD=1`, or `"disable_ollama_cloud": true` in `~/.ollama/server.json`. Confirm that `Ollama cloud disabled: true` appears in the logs [22]. Allow-list exact local model tags in backend config, and reject any `cloud` tag.
- **No authentication on the runtime.** Ollama has no authentication, so any local process can use the model. It also allows cross-origin requests from 127.0.0.1 and 0.0.0.0 by default [22]. Leave `OLLAMA_ORIGINS` unset. The runtime holds no data, so the risk is limited to misuse of compute and prompt contents in transit on loopback. Record this risk in the threat model.
- **Untrusted output.** Model output, tool calls and retrieved Jira and GitHub content stay untrusted. Validate tool calls against explicit contracts before executing them. Validate structured output against its schema [16].
- **Weights supply chain.** Pull only allow-listed models from the official Ollama library or the vendor's Hugging Face organisation. Avoid paths that need `trust_remote_code`. The Qwen4 card needs it for its reference tokenizer in Transformers [5].
- **No logging.** The no-content-logging rule extends to the runtime's own logs and to `ollama` debug modes.

## Hybrid verdict

Credible, under these conditions:

- Classify each request before routing it. Anything that contains data about Directs goes only to the local adapter. This includes conversations, Evidence, Candidate Evidence, Feedback, Reviews, and any Jira or GitHub content tied to a Direct. Generic work, such as explaining the Performance Framework or drafting templates without names, may go to a hosted model.
- The default must be local. A misclassification should fail closed, never open.
- A hosted model "under the company agreement" is still a third-party processor. OpenAI API data is not used for training by default and is kept for up to 30 days for abuse monitoring, with zero data retention available on request [24]. Anthropic deletes API inputs and outputs within 30 days unless agreed otherwise [25]. Whether the company agreement covers data about Directs is a question for the company, not a technical one.
- The weakness of the hybrid is that the most sensitive work also needs the most capability: Reviews and long Evidence histories. Those jobs therefore stay on the weaker model.

## Next step

Before adopting this design, run a one-day evaluation. Create a synthetic Direct, three months of fake 1on1 notes, and a sample Performance Framework. Run each candidate on the four jobs on the EM's actual laptop. Measure tool-call validity, Candidate Evidence precision, and summary omissions. Run the same inputs through the hosted model as the baseline.

## Unverified or open

- All benchmark numbers are vendor self-reports. Qwen cards note that many scores come from internal scaffolds [1].
- Qwen3.8-27B: Ollama's page gives no quantization or licence. The licence comes from the Hugging Face card [3][4].
- Qwen4-35B-A3B: published within the last week. Its quantization behaviour, real memory use and tool-calling quality are unknown.
- Gemma 4: the cards state no release date. The technical report is dated 2 July 2026.
- gpt-oss: I did not check whether a separate usage policy applies on top of Apache 2.0.
- Speeds for this project's hardware were not measured. The tok/s figures in [Hardware](#hardware) are either Ollama's figures on an unnamed chip or my own bandwidth estimates.
- macOS limits how much unified memory the GPU can use. I did not verify the exact default from an Apple source.
- I did not check the company's own agreement, data classification or AI policy.

## Sources

1. Qwen3.6-35B-A3B model card — https://huggingface.co/Qwen/Qwen3.6-35B-A3B
2. Gemma 4 model cards — https://huggingface.co/google/gemma-4-31B-it, https://huggingface.co/google/gemma-4-26B-A4B-it
3. Qwen3.8-27B model card — https://huggingface.co/Qwen/Qwen3.8-27B
4. Ollama `qwen3.8` — https://ollama.com/library/qwen3.8
5. Qwen4-35B-A3B model card — https://huggingface.co/Qwen/Qwen4-35B-A3B
6. Ollama `qwen4` — https://ollama.com/library/qwen4
7. gpt-oss-20b model card — https://huggingface.co/openai/gpt-oss-20b
8. Ollama `gpt-oss` — https://ollama.com/library/gpt-oss (also https://ollama.com/library/gemma4, https://ollama.com/library/qwen3.6)
9. llama.cpp function calling — https://github.com/ggml-org/llama.cpp/blob/master/docs/function-calling.md
10. Apple MacBook Pro tech specs — https://www.apple.com/macbook-pro/specs/
11. Ollama MLX announcement (30 Mar 2026) — https://ollama.com/blog/mlx
12. Ollama context length — https://docs.ollama.com/context-length
13. Ollama licence — https://github.com/ollama/ollama/blob/main/LICENSE; releases — https://github.com/ollama/ollama/releases
14. Ollama OpenAI compatibility — https://docs.ollama.com/api/openai-compatibility
15. Ollama tool calling — https://docs.ollama.com/capabilities/tool-calling
16. Ollama structured outputs — https://docs.ollama.com/capabilities/structured-outputs
17. llama.cpp licence — https://github.com/ggml-org/llama.cpp/blob/master/LICENSE
18. LM Studio terms — https://lmstudio.ai/app-terms
19. LM Studio developer docs — https://lmstudio.ai/docs/developer
20. mlx-lm — https://github.com/ml-explore/mlx-lm
21. mlx-lm server — https://github.com/ml-explore/mlx-lm/blob/main/mlx_lm/SERVER.md
22. Ollama FAQ — https://docs.ollama.com/faq
23. Ollama cloud — https://docs.ollama.com/cloud
24. OpenAI enterprise privacy — https://openai.com/enterprise-privacy/
25. Anthropic data retention — https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
