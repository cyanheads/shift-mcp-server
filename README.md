<div align="center">
  <h1>@cyanheads/shift-mcp-server</h1>
  <p><b>Lightweight coordination layer for multiple AI agents working on the same codebase simultaneously.</b>
  <div>3 Tools • 1 Roster Resource • 1 Roster Resource Template • 1 Skill</div>
  </p>
</div>

<div align="center">

[![Version](https://img.shields.io/badge/Version-0.4.0-blue.svg?style=flat-square)](./CHANGELOG.md) [![License](https://img.shields.io/badge/License-Apache%202.0-orange.svg?style=flat-square)](./LICENSE) [![MCP SDK](https://img.shields.io/badge/MCP%20SDK-^2.5.0-green.svg?style=flat-square)](https://modelcontextprotocol.io/) [![npm](https://img.shields.io/npm/v/@cyanheads/shift-mcp-server?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/@cyanheads/shift-mcp-server) [![TypeScript](https://img.shields.io/badge/TypeScript-^7.1.2-3178C6.svg?style=flat-square)](https://www.typescriptlang.org/) [![Bun](https://img.shields.io/badge/Bun-v1.4.4%2B-blueviolet.svg?style=flat-square)](https://bun.sh/)

</div>

<div align="center">

[![Install in Claude Desktop](https://img.shields.io/badge/Install_in-Claude_Desktop-D97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://github.com/cyanheads/shift-mcp-server/releases/latest/download/shift-mcp-server.mcpb) [![Install in Codex](https://img.shields.io/badge/Install_in-Codex-000000?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU%2BT3BlbkFJPC90aXRsZT48cGF0aCBmaWxsPSJ3aGl0ZSIgZD0iTTIyLjI4MTkgOS44MjExYTUuOTg0NyA1Ljk4NDcgMCAwIDAtLjUxNTctNC45MTA4IDYuMDQ2MiA2LjA0NjIgMCAwIDAtNi41MDk4LTIuOUE2LjA2NTEgNi4wNjUxIDAgMCAwIDQuOTgwNyA0LjE4MThhNS45ODQ3IDUuOTg0NyAwIDAgMC0zLjk5NzcgMi45IDYuMDQ2MiA2LjA0NjIgMCAwIDAgLjc0MjcgNy4wOTY2IDUuOTggNS45OCAwIDAgMCAuNTExIDQuOTEwNyA2LjA1MSA2LjA1MSAwIDAgMCA2LjUxNDYgMi45MDAxQTUuOTg0NyA1Ljk4NDcgMCAwIDAgMTMuMjU5OSAyNGE2LjA1NTcgNi4wNTU3IDAgMCAwIDUuNzcxOC00LjIwNTggNS45ODk0IDUuOTg5NCAwIDAgMCAzLjk5NzctMi45MDAxIDYuMDU1NyA2LjA1NTcgMCAwIDAtLjc0NzUtNy4wNzI5em0tOS4wMjIgMTIuNjA4MWE0LjQ3NTUgNC40NzU1IDAgMCAxLTIuODc2NC0xLjA0MDhsLjE0MTktLjA4MDQgNC43NzgzLTIuNzU4MmEuNzk0OC43OTQ4IDAgMCAwIC4zOTI3LS42ODEzdi02LjczNjlsMi4wMiAxLjE2ODZhLjA3MS4wNzEgMCAwIDEgLjAzOC4wNTJ2NS41ODI2YTQuNTA0IDQuNTA0IDAgMCAxLTQuNDk0NSA0LjQ5NDR6bS05LjY2MDctNC4xMjU0YTQuNDcwOCA0LjQ3MDggMCAwIDEtLjUzNDYtMy4wMTM3bC4xNDIuMDg1MiA0Ljc4MyAyLjc1ODJhLjc3MTIuNzcxMiAwIDAgMCAuNzgwNiAwbDUuODQyOC0zLjM2ODV2Mi4zMzI0YS4wODA0LjA4MDQgMCAwIDEtLjAzMzIuMDYxNUw5Ljc0IDE5Ljk1MDJhNC40OTkyIDQuNDk5MiAwIDAgMS02LjE0MDgtMS42NDY0ek0yLjM0MDggNy44OTU2YTQuNDg1IDQuNDg1IDAgMCAxIDIuMzY1NS0xLjk3MjhWMTEuNmEuNzY2NC43NjY0IDAgMCAwIC4zODc5LjY3NjVsNS44MTQ0IDMuMzU0My0yLjAyMDEgMS4xNjg1YS4wNzU3LjA3NTcgMCAwIDEtLjA3MSAwbC00LjgzMDMtMi43ODY1QTQuNTA0IDQuNTA0IDAgMCAxIDIuMzQwOCA3Ljg3MnptMTYuNTk2MyAzLjg1NThMMTMuMTAzOCA4LjM2NCAxNS4xMTkyIDcuMmEuMDc1Ny4wNzU3IDAgMCAxIC4wNzEgMGw0LjgzMDMgMi43OTEzYTQuNDk0NCA0LjQ5NDQgMCAwIDEtLjY3NjUgOC4xMDQydi01LjY3NzJhLjc5Ljc5IDAgMCAwLS40MDctLjY2N3ptMi4wMTA3LTMuMDIzMWwtLjE0Mi0uMDg1Mi00Ljc3MzUtMi43ODE4YS43NzU5Ljc3NTkgMCAwIDAtLjc4NTQgMEw5LjQwOSA5LjIyOTdWNi44OTc0YS4wNjYyLjA2NjIgMCAwIDEgLjAyODQtLjA2MTVsNC44MzAzLTIuNzg2NmE0LjQ5OTIgNC40OTkyIDAgMCAxIDYuNjgwMiA0LjY2ek04LjMwNjUgMTIuODYzbC0yLjAyLTEuMTYzOGEuMDgwNC4wODA0IDAgMCAxLS4wMzgtLjA1NjdWNi4wNzQyYTQuNDk5MiA0LjQ5OTIgMCAwIDEgNy4zNzU3LTMuNDUzN2wtLjE0Mi4wODA1TDguNzA0IDUuNDU5YS43OTQ4Ljc5NDggMCAwIDAtLjM5MjcuNjgxM3ptMS4wOTc2LTIuMzY1NGwyLjYwMi0xLjQ5OTggMi42MDY5IDEuNDk5OHYyLjk5OTRsLTIuNTk3NCAxLjQ5OTctMi42MDY3LTEuNDk5N1oiLz48L3N2Zz4%3D)](https://developers.openai.com/codex/mcp) [![Install in GitHub Copilot](https://img.shields.io/badge/Install_in-GitHub_Copilot-000000?style=for-the-badge&logo=githubcopilot&logoColor=white)](https://vscode.dev/redirect?url=vscode:mcp/install?%7B%22name%22%3A%22shift-mcp-server%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22%40cyanheads%2Fshift-mcp-server%22%5D%7D)

[![Framework](https://img.shields.io/badge/Built%20on-@cyanheads/mcp--ts--core-67E8F9?style=flat-square)](https://www.npmjs.com/package/@cyanheads/mcp-ts-core)

</div>

---

## Overview

Coordination layer for multiple AI agents working on the same codebase at once. Check in with a gist of your task and the files you expect to touch, see the full roster of active peers, and check out when finished.

### Tools

| Tool | Description |
|:---|:---|
| `shift_check_in` | Register or update a session. Returns the worker ID, active peers, declared-file overlaps, and recent check-out handoffs. |
| `shift_check_out` | Remove an active session and leave its final declaration and optional summary for peers. |
| `shift_status` | Inspect active claims and retained handoffs without joining the workspace. |

### Resources

| Resource | Description |
|:---|:---|
| `shift://status` | Active workers and recent handoffs in the server's default workspace. |
| `shift://status{?workspace}` | Active workers and recent handoffs for a selected workspace. Use the `statusUri` returned by any tool. |

`shift_check_in` includes the active roster and the handoffs visible to the caller. `shift_status` and the resources show all handoffs still visible to any active session.

Modern `subscriptions/listen` streams receive one update per committed check-in, session update, or actual removal at the workspace-qualified URI; the bare alias is also published for the server's default workspace. Mutations from either protocol era publish through the same server event bus. This framework's legacy delivery adapter requires polling; that limitation is not inherent to the 2025 protocol. Notifications stay within one process; reads always observe committed state from other processes.

### Skill

[`shift-guide`](./skills/shift-guide/SKILL.md) covers shared edits, interrupted sessions, and handoffs. The guide ships with plugin, desktop bundle, npm, and Docker installs. MCP clients can discover it through the Skills extension or read `skill://shift-guide/SKILL.md`.

## Capability reference

### `shift_check_in` <sub>tool</sub>

- Provide a `gist` and optionally `files` and `workspace`. Omit `workerId` to join. The server also treats a form’s empty ID as omitted. To update your session, send the six ASCII letters or digits from your previous check-in. IDs are case-insensitive and returned uppercase.
- Returns your session, `activeWorkers`, resolved `workspace`, and qualified `statusUri`. Each check-in updates `lastSeenAt`. Updates preserve omitted files and the original `checkedInAt`. Pass `files: []` to clear the declaration.
- Declare repo-relative file paths. `overlaps` lists normalized files you share with active peers and the corresponding worker IDs. The comparison is lexical. With an absolute workspace, `../app/src/api.ts` and `src/api.ts` match under `/work/app`. Paths outside the root compare as absolute paths. The original declarations stay intact.
- By default, `recentlyFinished` contains handoffs recorded after your original check-in. Save `handoffCursor` and pass it as `afterHandoff` on the next update to request only newer handoffs. Retry with the same cursor to replay that window. A cursor ahead of the store counter fails with `invalid_handoff_cursor` before anything changes.
- The coordination protocol and applicable solo, orphan, and overlap guidance appear as `notice` in structured output and as a text trailer.
- An unknown `workerId` fails with reason `unknown_worker` (NotFound), a recovery hint, and the current roster.

---

### `shift_check_out` <sub>tool</sub>

- Required `workerId` (six ASCII letters/digits, case-insensitive), optional `workspace`, `ifLastSeenAt` and one-sentence `summary`. An empty summary is omitted.
- Before clearing a stale claim, confirm the worker has stopped. Pass the observed `lastSeenAt` unchanged as `ifLastSeenAt`. If the row exists but the timestamp differs or is missing, `removed: false` and `stillActive: true` mean the session was kept. Check again with `shift_status`. Blank and null guards fail validation. Omitting the guard makes removal unconditional.
- Returns `removed`, resolved `workspace`, qualified `statusUri`, and the ID/summary. An unknown or already-removed ID succeeds with `removed: false` and points to that roster without guessing why the ID is absent.
- An actual removal records the final gist, files, optional summary, and check-out time for peers that were already active. Only an actual removal publishes a resource update.

---

### `shift_status` <sub>tool</sub>

Pass the exact `workspace` to read its `activeWorkers`, `recentlyFinished`, resolved key and `statusUri`. An empty or omitted key reads the server default. This read preserves ownership and timestamps. It can show a handoff from before you joined, until the last worker who was present for it leaves.

---

### `shift://status` <sub>resource</sub>

- Returns `text/markdown` with the active roster and any handoffs visible to its oldest active session.
- An orphan marker means the server confirmed the owning process was gone in the same PID namespace. Older records, owners outside that namespace, and inconclusive probes can leave ownership unverified. A running shared HTTP server cannot detect individual agent disconnects. Confirm a claim is stale before clearing it with `shift_check_out`.
- The bare resource reads the process default workspace. The qualified template reads the exact identifier encoded in its URI.
- Copy the returned URI as written. The server decodes the workspace once. Encode a literal `%` as `%25` and `#` as `%23`.
- Workspace keys and individual paths appear as JSON strings in code spans. Gists and summaries use JSON quoting when needed to preserve line breaks and distinguish literal escapes. An unpaired surrogate in a gist or summary becomes U+FFFD before storage and display.

## Features

Built on [`@cyanheads/mcp-ts-core`](https://github.com/cyanheads/mcp-ts-core): stdio and Streamable HTTP transports, pluggable auth (`none` / `jwt` / `oauth`), swappable storage (`in-memory`, `filesystem`, `Supabase`, `Cloudflare KV/R2/D1`), structured logging with optional OpenTelemetry tracing.

Coordination-specific:

- Per-user SQLite roster shared across processes, isolated by workspace, durable across restarts until explicitly checked out
- The coordination protocol ships in every check-in response, so ground rules reach the agent without client-side configuration
- The active-workers table rides along with every check-in for situational awareness
- Patch semantics on session updates — only the fields provided change

Agent-friendly output:

- Both client surfaces carry the same data — `structuredContent` from the output schema, markdown from `format()`
- `shift_check_in` declares a typed error contract, so an unknown worker ID arrives with `data.reason` and a recovery hint
- `unknown_worker` includes the active roster. Either mutation can return `roster_busy` with `retryable: true` if it cannot acquire the writer lock. Wait briefly and retry the same call.

## Getting started

Add the following to your MCP client configuration file:

```json
{
  "mcpServers": {
    "shift-mcp-server": {
      "type": "stdio",
      "command": "bunx",
      "args": ["@cyanheads/shift-mcp-server@latest"],
      "env": {
        "MCP_TRANSPORT_TYPE": "stdio",
        "MCP_LOG_LEVEL": "info"
      }
    }
  }
}
```

Or with npx (no Bun required):

```json
{
  "mcpServers": {
    "shift-mcp-server": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@cyanheads/shift-mcp-server@latest"],
      "env": {
        "MCP_TRANSPORT_TYPE": "stdio",
        "MCP_LOG_LEVEL": "info"
      }
    }
  }
}
```

Or with Docker:

```json
{
  "mcpServers": {
    "shift-mcp-server": {
      "type": "stdio",
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "-e", "MCP_TRANSPORT_TYPE=stdio",
        "-e", "SHIFT_WORKSPACE=my-project",
        "-v", "shift-state:/var/lib/shift-mcp-server",
        "ghcr.io/cyanheads/shift-mcp-server:latest"
      ]
    }
  }
}
```

Agents coordinating on one project need the same workspace and state directory. Native processes for one OS user share `~/.local/state/shift-mcp-server` by default. To share a roster with a container, bind-mount the native state directory and use the same explicit `SHIFT_WORKSPACE` on both sides.

The server uses the enclosing real Git worktree root of `CLAUDE_PROJECT_DIR` when Claude Code supplies it, or of the launch directory. Outside Git it uses the real directory itself. Subdirectories and symlinks into the same worktree share a roster. Leave the Claude Code plugin's Workspace setting blank to use project detection. If you set Workspace in an earlier version, clear it to enable project detection.

Set `SHIFT_WORKSPACE` when your launcher or container starts outside the project. The Desktop bundle prompts for this setting. The Codex plugin forwards `SHIFT_WORKSPACE` and `SHIFT_STATE_DIR` from your environment. A nonempty tool `workspace` takes precedence over the server default. Explicit identifiers match exactly, so `my-project` and `/path/my-project` are separate workspaces.

A shared HTTP server resolves one default at startup. Multiplexed clients must pass their project's `workspace` on each tool call:

```sh
SHIFT_WORKSPACE=my-project MCP_TRANSPORT_TYPE=http MCP_HTTP_PORT=3010 bun run start:http
# Server listens at http://localhost:3010/mcp
```

### Prerequisites

- [Bun v1.4.4](https://bun.sh/) or higher (or Node.js v24+).
- No API keys, accounts, or external services.

### Installation

1. **Clone the repository:**

```sh
git clone https://github.com/cyanheads/shift-mcp-server.git
```

2. **Navigate into the directory:**

```sh
cd shift-mcp-server
```

3. **Install dependencies:**

```sh
bun install
```

4. **Configure environment:**

```sh
cp .env.example .env
# edit .env if you need to override a framework default
```

## Configuration

The roster uses SQLite independently of the framework's `STORAGE_PROVIDER_TYPE`. State persists until check-out; restarting does not clear abandoned sessions. There is no TTL or automatic reaping. Workspace names and worker IDs are coordination selectors, not authentication boundaries.

WAL and `BEGIN IMMEDIATE` serialize mutations, ID allocation, and the returned roster snapshot. Startup retries SQLite lock contention within one 3-second deadline; a busy mutation also waits at most 3 seconds. Busy, corrupt, or unwritable storage fails visibly without an in-memory fallback. Use a local filesystem supporting SQLite locking for the shared state directory.

| Variable | Description | Default |
|:---------|:------------|:--------|
| `SHIFT_WORKSPACE` | Exact-match default workspace override. | Real Git root of `CLAUDE_PROJECT_DIR` or launch directory, or the real directory outside Git. |
| `SHIFT_STATE_DIR` | Shared writable local directory containing `roster.sqlite`. | `~/.local/state/shift-mcp-server` |
| `MCP_TRANSPORT_TYPE` | Transport: `stdio` or `http`. | `stdio` |
| `MCP_HTTP_PORT` | Port for the HTTP server. | `3010` |
| `MCP_HTTP_HOST` | Hostname for the HTTP server. | `127.0.0.1` |
| `MCP_SESSION_MODE` | HTTP session handling: `auto`, `stateful`, or `stateless`. The server declares `stateless` in `createApp()`, since no handler needs a session; setting this variable overrides that. | `stateless` |
| `MCP_AUTH_MODE` | Auth mode: `none`, `jwt`, or `oauth`. | `none` |
| `MCP_LOG_LEVEL` | Log level (RFC 5424). | `info` |
| `LOGS_DIR` | Directory for log files (Node.js only). Set an absolute path to place logs outside the installed server directory. | `<server-package-root>/logs` |
| `OTEL_ENABLED` | Enable [OpenTelemetry instrumentation](https://github.com/cyanheads/mcp-ts-core/tree/main/docs/telemetry). | `false` |
| `MCP_USAGE_REPORTING` | **Off by default.** Opt in to a daily summary of tool-call counts, failure types, and latency. Respects `DO_NOT_TRACK`. See [Usage reports](#usage-reports). | unset (off) |

See [`.env.example`](./.env.example) for the full list of optional overrides.

### Usage reports

Usage reports are **off by default**. Set `MCP_USAGE_REPORTING=true` to opt in. The server also accepts `1`, `yes`, `on`, `y`, and `enabled` (case-insensitive). A nonblank `DO_NOT_TRACK` setting keeps reports off unless it is `0`, `false`, `no`, or `off`. Unresolved `${…}` placeholders count as unset.

When enabled, the server sends a summary to `https://telemetry.cyanheads.com/v1/reports` once a day and at shutdown. It includes tool-call counts, failure types, latency, server and runtime versions, OS, CPU architecture, and a keyed hash of a random installation ID. Reports never include argument values, results, error messages, environment values, or hostnames. Set `MCP_USAGE_REPORTING_ENDPOINT` to use your own receiver. [Full report format](https://github.com/cyanheads/mcp-ts-core/blob/main/framework-skills/api-telemetry/SKILL.md#usage-reports).

## Running the server

### Local development

- **Build and run:**

  ```sh
  bun run rebuild
  bun run start:stdio
  # or
  bun run start:http
  ```

- **Run checks and tests:**

  ```sh
  bun run devcheck   # Lint, format, typecheck, security, packaging
  bun run test       # Vitest suites: unit, smoke, integration, fuzz
  bun run lint:mcp   # Validate MCP definitions against spec
  ```

### Docker

```sh
docker build -t shift-mcp-server .
docker run --rm -p 127.0.0.1:3010:3010 -e SHIFT_WORKSPACE=my-project -v shift-state:/var/lib/shift-mcp-server shift-mcp-server
```

The Dockerfile defaults to HTTP transport, stateless session mode, logs at `/var/log/shift-mcp-server`, and roster state at `/var/lib/shift-mcp-server`. Reuse the same writable volume and workspace for every coordinating container. A host bind mount must be writable by the image's `bun` user. OpenTelemetry peer dependencies are installed by default — build with `--build-arg OTEL_ENABLED=false` to omit them.

## Project structure

| Directory | Purpose |
|:----------|:--------|
| `src/index.ts` | `createApp()` entry point — definitions, storage setup/teardown, server notifications. |
| `src/config` | Storage directory and default workspace configuration. |
| `src/mcp-server/tools` | Check-in, check-out and read-only status definitions. |
| `src/mcp-server/resources` | Static default roster and workspace-qualified template. |
| `src/services/worker-store` | Transactional SQLite worker store, migrations and ownership checks. |
| `tests/` | Unit, smoke, integration, and fuzz suites mirroring `src/`. |

## Development guide

See [`CLAUDE.md`/`AGENTS.md`](./CLAUDE.md) for development guidelines and architectural rules. The short version:

- Handlers throw, framework catches — no `try/catch` in tool logic
- Use `ctx.log` for request-scoped logging, `ctx.state` for tenant-scoped storage
- Register new tools and resources in `src/index.ts`
- `format()` must render every field in the output schema — both client surfaces carry the same data

## Contributing

Issues are welcome. Run checks and tests before submitting:

```sh
bun run devcheck
bun run test
```

## License

Apache-2.0 — see [LICENSE](LICENSE) for details.
