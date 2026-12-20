# Agent harness options

Research for [#12](https://github.com/PatyCu/calico/issues/12), part of the [thin harness map](https://github.com/PatyCu/calico/issues/11). Checked on 2026-12-20 against official docs, source repositories and GitHub release pages. Claims marked *unverified* were not confirmed in a primary source.

## Candidates

| Candidate | What it is | License | Latest release, cadence |
|---|---|---|---|
| opencode | Coding-agent app (TUI, desktop, headless HTTP server) | MIT [L1] | v2.6.6, several releases a week [R] |
| Claude Agent SDK (TS/Python) | Library that runs the bundled Claude Code binary as a subprocess [A1] | Anthropic Commercial Terms, not OSS [A1][L2] | TS v0.3.353, near-daily [R] |
| Koog | JetBrains Kotlin agent framework | Apache-2.0 [R] | 1.4.0, about monthly since 1.0 (May 2026) [R] |
| Spring AI 2.1 | Spring model, tool, memory and MCP abstractions | Apache-2.0 [R] | 2.1.1, monthly patch trains [R] |
| LangChain4j | JVM LLM framework (AI Services) | Apache-2.0 [R] | 1.25.0, several maintained lines [R] |
| Vercel AI SDK (added) | TypeScript model, tool and streaming library | Apache-2.0 [L3] | ai@7.1.15, near-daily [R] |
| From scratch (Kotlin) | Own loop on the Anthropic Java SDK | Apache-2.0 [R] | SDK v3.25.0, several releases a week [R] |

## Pass/fail criteria

| Candidate | Outbound traffic limited to model + MCP allow-list | Built-in shell/file/web tools removable | Result |
|---|---|---|---|
| opencode | Configurable, many switches: `update: "disable"`, `share: "disabled"`, `OPENCODE_DISABLE_MODELS_FETCH` (else fetches `https://models.opencode.ai`), `OPENCODE_DISABLE_AUTOUPDATE`, plus free-model and plugin defaults [O1][O2]. No vendor telemetry found in source; *unverified* for every package | Built-ins (shell, write, edit, webfetch, websearch, subagent and more) are registered by default; hidden by permission `deny` rules or removed by a plugin `remove` transform [O3] | Pass with effort; large surface to keep locked down |
| Claude Agent SDK | Configurable: `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` covers auto-update, metrics, error reports and feedback; marketplace auto-install needs its own variable [A2][A3]. Endpoint-managed policy loads regardless of `settingSources: []` [A4] | `tools` takes an explicit list; `disallowedTools` removes a named tool from context [A4] | Pass with effort; behaviour tracks Claude Code releases |
| Koog | Library makes no calls of its own; OpenTelemetry/Langfuse exporters are opt-in features (source grep) [K1] | Built-ins are opt-in, live in `agents-ext` [K2] | Pass |
| Spring AI | Library makes no calls of its own; no vendor telemetry found (*unverified* by source audit) | No built-in tools; shell/file/web tools live in a separate community module [S1] | Pass |
| LangChain4j | Library makes no calls of its own (*unverified* by source audit) | No shell/file tools in core [J1] | Pass |
| Vercel AI SDK | Sends nothing itself; telemetry goes only to integrations the app registers [V1] | No built-in tools | Pass |
| From scratch | Only what Calico calls; SDK OpenTelemetry is a no-op unless the app registers a tracer [F1] | Nothing to remove | Pass |

## Comparison criteria

| Candidate | Tool contract and MCP | Write-tool confirmation | Conversation persistence | Streaming | Process model and Spring fit | Anthropic adapter by base URL, key, model (LiteLLM) | Footprint; use vs fight |
|---|---|---|---|---|---|---|---|
| opencode | Plugin tool registry; MCP client (stdio, remote) [O2][O3] | Permission `ask` rules with approval over the HTTP API [O3][O4] | Own session store and event log, export/import [O4] | Event stream over its API [O4] | Separate process (`opencode` server, 217 operations) beside or replacing Spring [O4] | Provider config with custom endpoints; model catalogue comes from models.dev [O1][O2] | 252 MB of packages in the repo; a coding agent. Calico would disable most of it and fight its session, prompt and permission model |
| Claude Agent SDK | In-process tools exposed as an SDK MCP server; MCP client [A4] | `canUseTool` callback and hooks [A4] | JSONL transcripts in plaintext under `~/.claude/projects/`, 30-day cleanup [A2]; `persistSession: false` or a custom `sessionStore` [A4] | `includePartialMessages` [A4] | Node or Python process spawning a native binary; Spring becomes a sidecar or is replaced [A1][A4] | `ANTHROPIC_BASE_URL`, gateway support documented [A5]; Claude models only [A5] | Large binary dependency; agent loop, prompts and context management are Claude Code's. Calico would fight transcripts on disk, settings loading and the coding-agent system prompt; M3 providers impossible |
| Koog | Typed tool registry; MCP client (stdio, SSE) [K3]; `agents-mcp-server` module exists in source [K1] | No dedicated gate; possible through a strategy-graph node or event interceptor (*unverified* as a pattern) [K1] | Checkpoints (in-memory, file, custom provider); default stores nothing [K4] | Streaming API [K5] | Embedded library; Spring Boot starter targets Boot 3.5, a Boot 4 build exists [K1] | `AnthropicClientSettings(baseUrl, messagesPath)` on its own Ktor client; models resolved through an `LLModel` map [K1] | Medium; graph-strategy model is more than Calico needs |
| Spring AI 2.1 | `@Tool` and `ToolCallback`; MCP client and server autoconfiguration [S1][S2] | Built-in, stateless: `requiresConfirmation`, `ToolCallConfirmationPolicy`, pause returned as an ordinary response and resumed with `ToolCallDecisions`; survives restarts if Calico persists the paused reply [S3] | `ChatMemoryRepository`; session memory in 2.1 [S2][S3] | `Flux<ChatResponse>` [S4] | Embedded in the existing Spring Boot backend; Spring AI 2.1 builds on Boot 4.2 (Calico is on 4.1.2) [S2] | `spring.ai.anthropic.base-url`, custom headers; built on the official Anthropic Java SDK [S4] | Small per module; Calico uses tools, confirmation, MCP and the Anthropic model, and can skip the rest |
| LangChain4j | `@Tool`, AI Services; MCP client (stdio, streamable HTTP) [J1][J2] | `requiresApproval` on tools [J1] | `ChatMemoryStore` interface (*unverified* detail) | `TokenStream`, streaming model [J1][J3] | Embedded library; Spring Boot 3 and 4 starters [J3] | `.baseUrl(...)` on its own Anthropic client [J3] | Medium; AI Services proxies hide the loop Calico wants to own |
| Vercel AI SDK | `tool()` with schemas; MCP client [V2] | `toolApproval` [V2] | None built in; app-owned | `streamText`, UI streaming hooks [V2] | Runs inside Next.js server routes; replaces the Kotlin backend for the harness (revises ADR 0002) | `createAnthropic({ baseURL, apiKey })` on the Messages API [V3] | Small core; fits a TypeScript harness, but moves Directs data handling into Next.js |
| From scratch | Calico's own contract; official MCP helpers in `anthropic-java-mcp` [F2] | Calico's own state machine | Calico's own store | `createStreaming` with accumulator [F2] | Embedded in Spring Boot, no new process | `baseUrl`, `ANTHROPIC_BASE_URL`, auth token [F2] | Smallest; all loop, retry and gate code is Calico's to write and test. `BetaToolRunner` exists but approval needs the manual loop [F1][F3] |

## Shortlist

1. **Spring AI 2.1 on the existing Spring Boot backend.** Passes both security gates, keeps ADR 0002 and the modular monolith, and already has the hardest harness feature, a stateless write-tool confirmation gate that can pause across HTTP requests. MCP client and server are both available for later. Its Anthropic model wraps the official Java SDK, so the adapter stays thin. Cost: a Boot 4.1 → 4.2 upgrade, and Calico must still own persistence and keep Spring AI types behind its own contracts.
2. **Vercel AI SDK in Next.js**, only if the language decision moves the harness to TypeScript. It has approval, MCP and browser streaming built in and would remove the backend → Next.js stream hop. Cost: revising ADR 0002, and putting Directs data handling and secrets in the Next.js server.
3. **From scratch in Kotlin on the Anthropic Java SDK** as the baseline. No dependency beyond the official SDK, so the security surface is the smallest. Cost: Calico writes and tests the loop, confirmation state machine and MCP wiring that Spring AI already provides.

Ruled out: **Claude Agent SDK** (Commercial Terms, a subprocess binary whose transcripts and settings live outside Calico's control, Claude-only providers) and **opencode** (a full coding agent that Calico would mostly disable). **Koog** and **LangChain4j** pass but offer less than Spring AI for this shape: Koog has no confirmation gate and a heavier strategy model; LangChain4j hides the loop behind AI Services.

## Not verified

- Full absence of telemetry in Spring AI and LangChain4j: no source audit beyond docs.
- opencode outbound behaviour across all packages and plugins; only `core`, `cli` and `schema` were searched.
- Whether the Agent SDK's bundled binary can update itself outside `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- Koog confirmation pattern and LangChain4j `ChatMemoryStore` details.
- Each library's behaviour against a LiteLLM gateway; only base URL support was confirmed.

## Sources

- [R] GitHub repositories and release pages: [anomalyco/opencode](https://github.com/anomalyco/opencode/releases), [claude-agent-sdk-typescript](https://github.com/anthropics/claude-agent-sdk-typescript/releases), [JetBrains/koog](https://github.com/JetBrains/koog/releases), [spring-ai](https://github.com/spring-projects/spring-ai/releases), [langchain4j](https://github.com/langchain4j/langchain4j/releases), [vercel/ai](https://github.com/vercel/ai/releases), [anthropic-sdk-java](https://github.com/anthropics/anthropic-sdk-java/releases)
- [L1] [opencode LICENSE](https://github.com/anomalyco/opencode/blob/dev/LICENSE); [L2] [Agent SDK LICENSE.md](https://github.com/anthropics/claude-agent-sdk-typescript/blob/main/LICENSE.md); [L3] [vercel/ai LICENSE](https://github.com/vercel/ai/blob/main/LICENSE)
- [O1] opencode source: `packages/schema/src/config.ts`, `packages/core/src/models-dev.ts`, `packages/cli/src/server-process.ts`; [O2] [opencode config docs](https://opencode.ai/docs/config/); [O3] opencode source: `packages/core/src/tool/AGENTS.md`, `packages/core/src/tool/plugin/`, `packages/core/src/permission.ts`; [O4] [opencode server API](https://opencode.ai/docs/server/)
- [A1] [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview); [A2] [Data usage](https://code.claude.com/docs/en/data-usage); [A3] [Environment variables](https://code.claude.com/docs/en/env-vars); [A4] [Agent SDK TypeScript reference](https://code.claude.com/docs/en/agent-sdk/typescript); [A5] [LLM gateways](https://code.claude.com/docs/en/llm-gateway)
- [K1] Koog source: `prompt-executor-anthropic-client/.../AnthropicLLMClient.kt`, `agents/agents-mcp-server`, `agents/agents-features/agents-features-opentelemetry`, `gradle/libs.versions.toml`; [K2] [Built-in tools](https://docs.koog.ai/tools/built-in-tools/); [K3] [MCP](https://docs.koog.ai/model-context-protocol/); [K4] [Agent persistence](https://docs.koog.ai/features/agent-persistence/); [K5] [Streaming API](https://docs.koog.ai/streaming-api/)
- [S1] [Spring AI tools](https://docs.spring.io/spring-ai/reference/tools/index.html); [S2] Spring AI source: `auto-configurations/mcp/`, `spring-ai-model/.../chat/memory/`, root `pom.xml`; [S3] [Tool call confirmation](https://docs.spring.io/spring-ai/reference/tools/confirmation.html); [S4] [Anthropic chat](https://docs.spring.io/spring-ai/reference/integrations/models/anthropic/chat.html)
- [J1] [LangChain4j tools](https://docs.langchain4j.dev/tutorials/tools); [J2] [LangChain4j MCP](https://docs.langchain4j.dev/tutorials/mcp); [J3] [LangChain4j Anthropic](https://docs.langchain4j.dev/integrations/language-models/anthropic)
- [V1] [AI SDK telemetry](https://ai-sdk.dev/docs/ai-sdk-core/telemetry); [V2] [AI SDK tools](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling); [V3] [AI SDK Anthropic provider](https://ai-sdk.dev/providers/ai-sdk-providers/anthropic)
- [F1] Anthropic Java SDK source: `anthropic-java-core/.../core/ClientOptions.kt`, `helpers/BetaToolRunner.kt`; [F2] [Java SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/java); [F3] [Tool runner](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-runner)
