# Research: Evidence about a Direct from Jira and GitHub

Answers [issue #3](https://github.com/PatyCu/calico/issues/3). Researched 2026-12-12 against first-party docs. Claims marked **(unverified)** could not be confirmed in a primary source.

## Summary

- Both systems expose dated, per-person activity well enough to build Evidence. **Jira:** JQL search plus issue changelogs and comments. **GitHub:** search qualifiers plus PR review, comment and commit endpoints. Each item has a URL and a timestamp, so it can be cited.
- Both vendors ship official remote MCP servers. These servers act with the signed-in user's own permissions and have read-only modes, so Calico can use them as outbound MCP tools rather than writing custom REST adapters first.
- For least privilege, use a **GitHub fine-grained PAT** (read-only, one org, selected repos) and a **Jira scoped API token** or **OAuth 2.0 (3LO)** with read scopes. Classic GitHub PATs and unscoped Jira tokens grant much broader access.
- Rate limits are not a constraint for one manager with a handful of Directs. The exception is GitHub search, which allows 30 requests per minute and caps each query at 1,000 results.
- Activity counts (PRs, commits, tickets closed) are misleading as performance measures. Treat them as pointers to artifacts that a human reads. Much of the retrieved content is written by, or about, other people.

## Jira Cloud

### Where per-person activity lives

| Evidence | Endpoint (REST v3) | How to scope to the Direct |
|---|---|---|
| Issues assigned to, reported by, or resolved by the Direct | `GET/POST /rest/api/3/search/jql` (token pagination via `nextPageToken`; `expand=changelog` supported) | JQL: `assignee = <accountId>`, `reporter = ...`, `status WAS "Done" BY <accountId> DURING ("d1","d2")`, `status CHANGED BY <accountId> AFTER ...` |
| Status transitions, with who and when | `GET /rest/api/3/issue/{key}/changelog`, `POST /rest/api/3/changelog/bulkfetch` (up to 1000 issues, filter by up to 10 field IDs) | Filter changelog entries by `author.accountId` |
| Comments | `GET /rest/api/3/issue/{key}/comment` | Filter by `author.accountId` |
| Worklogs (time logged) | `GET /rest/api/3/issue/{key}/worklog` | Filter by author |
| Resolve a person to an accountId | `GET /rest/api/3/user/search`, `GET /rest/api/3/myself` | |

Notes:
- Paths, methods and scopes come from Atlassian's published OpenAPI spec (`https://dac-static.atlassian.com/cloud/jira/platform/swagger-v3.v3.json`). The spec marks the legacy `GET/POST /rest/api/3/search` as deprecated: "Currently being removed". Use `/search/jql`.
- JQL `WAS` and `CHANGED` support the predicates `BY`, `DURING`, `AFTER`, `BEFORE` and `ON`. `CHANGED` also supports `FROM` and `TO`. Both work **only on Assignee, Fix Version, Priority, Reporter, Resolution and Status**. They search only the most recent 10,000 changes per issue. Source: https://support.atlassian.com/jira-software-cloud/docs/jql-operators/
- Jira Cloud JQL has no built-in way to query "commented by person X" **(unverified; Atlassian Marketplace apps add one)**. To find comments, list candidate issues first, for example `updated >= -30d AND project in (...)`, then filter comments by author on the client.

### Atlassian Remote MCP server (Rovo MCP)

- Endpoint `https://mcp.atlassian.com/v2/mcp`. It uses OAuth 2.1, and API-token auth is optional. Actions "respect users' existing access controls and permissions". Source: https://support.atlassian.com/atlassian-rovo-mcp-server/docs/getting-started-with-the-atlassian-remote-mcp-server/
- Jira read tools relevant to Evidence: `searchJiraIssuesUsingJql`, `getJiraIssue`, `listJiraIssueChangelogs`, `listJiraIssueComments`, `listJiraIssueWorklogs`, `lookupJiraAccountId`, `getJiraUser`, `listJiraBoardSprints`, `getJiraBoardSprintData`. Tools are grouped as `read_jira`, `search_jira`, `write_jira`, `delete_jira` and `manage_jira`. Delete and manage are disabled by default. Source: https://support.atlassian.com/atlassian-rovo-mcp-server/docs/supported-tools/
- The getting-started page documents **no read-only mode**. Calico would need its own allowlist of read tools. "Enriched" Teamwork Graph tools (for example `search`, `searchAtlassian`) consume Rovo credits. The Jira tools above are not marked Enriched.
- MCP-specific rate limits are **unverified** because the docs do not state them.

### Authentication and minimal scopes

- **API token, unscoped (basic auth with email:token):** has the full rights of the user. Atlassian recommends it only for scripts. Source: https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/
- **API token with scopes:** created at id.atlassian.com. It must call `https://api.atlassian.com/ex/jira/{cloudId}` and lasts 1 to 365 days. Atlassian recommends it over unscoped tokens. Source: https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/
- **OAuth 2.0 (3LO):** uses `auth.atlassian.com/authorize` and `/oauth/token`, with the cloudId taken from `accessible-resources`. `offline_access` gives rotating refresh tokens that expire after 90 days of inactivity. User permissions still apply on top of scopes. Source: https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/
- **Minimal read scopes (from the OpenAPI spec):**
  - Classic scopes: `read:jira-work` (search, changelog, comments, worklogs) and `read:jira-user` (user search, myself).
  - Granular scopes for search: `read:issue-details:jira`, `read:field:jira`, etc.
  - Granular scopes for changelog: `read:issue.changelog:jira`, `read:issue-meta:jira`, `read:avatar:jira`.
  - Granular scopes for comments: `read:comment:jira`, `read:user:jira`, etc.
- The user also needs the *Browse projects* permission on each project.

### Rate limits

Source: https://developer.atlassian.com/cloud/jira/platform/rate-limiting/

- **Points-based hourly quotas** apply to OAuth, Forge and Connect apps. Enforcement began 2026-03-02. Tier 1 is a global pool of 65,000 points per hour. A core read costs about 1 point plus 1 point per object; user and identity objects cost 2 points.
- **API-token traffic is exempt from the points quota.** It is governed only by burst limits: GET at 100 requests per second on paid plans and 25 on Free.
- A throttled request returns `429` with `Retry-After` and `RateLimit-Reason`.

## GitHub

### Where per-person activity lives

| Evidence | API | How to scope to the Direct |
|---|---|---|
| PRs authored, reviewed, commented on | `GET /search/issues` (REST) or GraphQL `search` | `type:pr author:<login>`, `reviewed-by:<login>`, `commenter:<login>`, `involves:<login>` with `org:`, `created:`, `merged:`, `closed:` ranges ([search syntax](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests)) |
| Review verdicts and bodies | `GET /repos/{o}/{r}/pulls/{n}/reviews` | Filter by `user.login` ([docs](https://docs.github.com/en/rest/pulls/reviews)) |
| Inline review comments | `GET /repos/{o}/{r}/pulls/{n}/comments`, `.../reviews/{id}/comments` | Filter by author |
| Conversation comments | `GET /repos/{o}/{r}/issues/{n}/comments` | Filter by author |
| Commits | `GET /repos/{o}/{r}/commits?author=<login or email>&since=&until=` ([docs](https://docs.github.com/en/rest/commits/commits)) | `author` parameter |
| Aggregated contributions | GraphQL `User.contributionsCollection(from, to, organizationID)` | Returns PR, review, issue and commit contributions plus totals. The window defaults to one year. Private and internal repo contributions require `read:user`, and are otherwise only counted (`restrictedContributionsCount`). For reviews it returns only the *most recent* review per PR. (Verified by GraphQL introspection.) |
| Event feed | `GET /users/{u}/events` | **Not suitable.** It holds at most 300 events from the last 30 days, with 30 s to 6 h latency. Another user's private events are visible only when authenticated as that user. ([docs](https://docs.github.com/en/rest/activity/events)) |

### Official GitHub MCP server

Source: https://github.com/github/github-mcp-server and [docs/remote-server.md](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md)

- Remote endpoint `https://api.githubcopilot.com/mcp/`. Auth is OAuth or a PAT sent as a Bearer token. The server can also run locally.
- **Read-only:** use the `--read-only` flag or `GITHUB_READ_ONLY=1` locally. Remotely, use the `X-MCP-Readonly` header or `/readonly` paths, such as `/x/pull_requests/readonly`. `X-MCP-Toolsets` limits which toolsets are exposed.
- Tools relevant to Evidence:
  - `search_pull_requests`, `search_issues`
  - `pull_request_read` with methods `get_reviews`, `get_review_comments` and `get_comments`
  - `list_commits` (author and date filters), `get_commit`
  - `get_me`, `search_users`
- Lockdown mode (`--lockdown-mode` / `X-MCP-Lockdown`) filters public-repo content from authors without push access. It is a mitigation against prompt injection, not an authorization boundary.

### Authentication and minimal permissions

- **Fine-grained PAT (preferred for single-user Calico):**
  - Limited to one resource owner (one org) and to selected repositories, with read-only permissions.
  - Expires after 30 days by default, and orgs can enforce a maximum lifetime.
  - Orgs can require admin approval or block fine-grained PATs entirely.
  - Source: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- **Minimal fine-grained permissions:**
  - **Pull requests: read** for reviews and review comments.
  - **Contents: read** for commits.
  - **Issues: read** for issue comments.
  - **Metadata: read** is always included.
  - Source: https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
  - Search requires access to the repos in the query; the exact fine-grained permission for `/search/issues` is **unverified**.
- **Classic PAT:** "can access every repository that you can access" and has no read-only private-repo scope. Avoid it.
- **GitHub App:** an org owner must install it. It gives higher limits, up to 12,500 requests per hour (15,000 on Enterprise Cloud). This is overkill for one user unless the org forbids PATs.

### Rate limits

Sources: https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api, https://docs.github.com/en/rest/search/search

- **REST:** 5,000 requests per hour for a PAT or user token.
- **Secondary limits:** 100 concurrent requests, 900 points per minute per REST endpoint, and 2,000 per minute for GraphQL.
- **Search:** 30 requests per minute, with **at most 1,000 results per query**. Split large ranges by date.
- GitHub Apps using a user access token must include `is:issue` or `is:pull-request` in searches.

## Meaningful vs misleading signals

**More meaningful when read as artifacts, not counts:**
- Content of the Direct's review comments: depth, kindness, whether they catch real issues, and mentoring.
- PR descriptions and design discussion, and the scope and risk of merged changes.
- Jira tickets taken from start to done, including ones reopened (`status CHANGED FROM "Done"`), and comments that unblock others.
- Cross-team issues the Direct raised or resolved.

Each such item is a dated Evidence candidate with a link for the manager to judge.

**Noisy or misleading on their own:**
- Raw PR, commit or ticket counts, lines changed, and story points. Commit count depends on how the Direct uses git, and `author` matching depends on email mapping.
- `contributionsCollection` returns only the latest review per PR.
- Time in status depends on team workflow and on who moves tickets.
- Worklogs reflect logging habits.

**Guidance:**
- The SPACE framework (Forsgren et al., *ACM Queue* 19(1), 2021) argues productivity "cannot be measured by a single metric" and is more than activity levels. Source: https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/ (the full text at queue.acm.org could not be fetched, so detailed "myths" claims are **unverified** here).
- DORA warns that turning metrics into targets invites gaming (Goodhart's law) and that cross-team comparison misleads. Source: https://dora.dev/guides/dora-metrics-four-keys/
- Missing activity is not evidence of low performance. Pairing, incidents, interviews, meetings and work outside these tools leave no trace.

## Data about other people and sensitivity

- **Other people's content:** retrieved comments, reviews and threads include words by peers, reviewers and reporters, often naming or critiquing others. Evidence about the Direct should quote only the Direct's own contributions, and link to other people's content rather than store it.
- **Third-party assessments:** a reviewer's verdict on the Direct's PR is a peer's judgement. Label it as such, not as the manager's observation.
- **Confidential material:** private repo code, security issues, HR or customer tickets and attachments can surface through broad queries. Scope repos and projects explicitly. Avoid attachment and code tools by default.
- **Worklogs and timestamps:** these can reveal working hours and absences, which is surveillance-adjacent. Do not surface them by default.
- **Employee monitoring law:** collecting work-activity data to assess staff is personal-data processing about employees. Under GDPR-style regimes this typically needs a lawful basis, transparency to the Direct, proportionality, possibly a DPIA, and avoidance of solely automated decisions with significant effects. This is general knowledge; it is **unverified** for the user's jurisdiction because the ICO guidance page was unavailable when fetched. The manager should check employer policy before connecting Calico to work systems.
- **Untrusted content:** all retrieved content is untrusted (prompt-injection risk), as [security requirements](../security.md) require.

## Implications for Calico

1. Start with outbound MCP to the two official servers, in read-only mode and with an explicit tool allowlist. Credentials stay server-side.
2. Model Evidence as `{direct, source, url, occurredAt, kind, excerpt-of-Direct's-own-words, manager note}`. Never auto-score from counts.
3. A per-Direct identity map (Jira accountId, GitHub login, commit emails) is required, because neither system knows who the Directs are.
4. Before any of this, define identity, retention and audit rules per [security requirements](../security.md).
