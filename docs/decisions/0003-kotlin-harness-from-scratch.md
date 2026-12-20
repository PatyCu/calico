# 0003 — Build the agent harness in Kotlin on the Anthropic Java SDK

Status: accepted.

## Context

Calico is built on a thin, purpose-built agent harness. The harness and the domain share one local database, each module owning its tables, and a single egress component is the only code allowed to open outbound connections ([boundary decision](https://github.com/PatyCu/calico/issues/13)). The [harness options research](https://github.com/PatyCu/calico/blob/research/agent-harness-options/docs/research/agent-harness-options.md) shortlisted Spring AI 2.1, the Vercel AI SDK, and building on the official Anthropic Java SDK.

## Decision

Build the harness from scratch, in-process in the Spring Boot backend, in Kotlin on the official Anthropic Java SDK, with no agent framework. The egress component builds the SDK client. Outbound MCP, when needed, uses the official MCP Java SDK behind egress. [ADR 0002](0002-kotlin-backend.md) stands.

## Considered options

- **Vercel AI SDK in Next.js, or a separate harness process:** needs a second egress component, a cross-process hard delete by scope reference and a network API between harness and domain, and puts Directs data and the model key in Next.js.
- **Spring AI 2.1:** offers a confirmation gate and MCP, but adds a second abstraction under Calico's own provider contracts, requires a Boot 4.2 upgrade, and its autoconfigured HTTP clients make the egress rule harder to enforce.
- **Claude Agent SDK and opencode:** coding agents with out-of-process binaries and stores that Calico would mostly disable; the Agent SDK is also Claude-only and not open source.

## Consequences

Calico owns and tests the agent loop, stream accumulation, retries and the write-tool confirmation state machine. Additional providers (M3) are adapters behind Calico's own contracts. The Anthropic Java SDK is an approved production dependency, added by the first harness slice.
