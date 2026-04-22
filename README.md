# ExecOS — AI Operating System for Humans

> Capture. Remember. Decide. Execute.

A minimal but powerful system to capture tasks, store memory, and generate
actionable plans using **YandexGPT**. Frontend on **Cloudflare Pages**,
backend on **Yandex Cloud Functions** behind **Yandex API Gateway**.

<p align="center">
  <img alt="ExecOS architecture" src="https://dummyimage.com/1200x260/0b0b0f/8b8bff&text=ExecOS" />
</p>

## Architecture

```
┌─────────────────────┐        ┌──────────────────────────────┐        ┌────────────────┐
│  React + Vite + TS  │  HTTP  │  Yandex API Gateway          │  HTTP  │ Yandex Function│
│  Cloudflare Pages   │◀──────▶│  /capture /items /plan ...   │◀──────▶│ (Node.js 18)   │
└─────────────────────┘        └──────────────────────────────┘        └───────┬────────┘
                                                                                │
                                                                                ▼
                                                                       ┌────────────────┐
                                                                       │   YandexGPT    │
                                                                       │ lite + pro     │
                                                                       └────────────────┘
```

## Features

1. **Inbox** — quick capture of tasks, notes, ideas.
2. **Memory** — tagged, timestamped items, filterable by kind / tag.
3. **AI Planner** — `POST /plan` turns your items into the top next actions (YandexGPT-pro).
4. **Decision Assistant** — `POST /decide` returns pros / cons / risks / recommended action.
5. **Daily Plan** — `POST /daily` synthesizes a realistic day with a schedule.
6. **Agent mode (optional)** — MCP / OpenClaw adapter behind a feature flag.

## Strict tech choices

| Layer    | Choice                                  |
| -------- | --------------------------------------- |
| Frontend | React + Vite + TypeScript               |
| Hosting  | Cloudflare Pages                        |
| Backend  | Yandex Cloud Functions (Node.js 18, TS) |
| Gateway  | Yandex API Gateway                      |
| AI       | YandexGPT (`lite` + `pro`)              |
| Agents   | MCP / OpenClaw adapter (optional)       |

## Repo layout

```
execos/
├── frontend/               # React + Vite + TS app (Cloudflare Pages)
├── backend/                # Yandex Cloud Functions handler (TS)
│   └── src/
│       ├── handler.ts      # Yandex Function entrypoint
│       ├── router.ts       # HTTP routing
│       ├── providers/
│       │   └── yandexgpt.ts
│       ├── prompts.ts      # centralized prompts
│       ├── mcp/adapter.ts  # MCP / OpenClaw adapter
│       └── handlers/{capture,items,plan,decide,daily}.ts
├── deploy/                 # Cloudflare + Yandex + API Gateway docs
├── .github/workflows/      # CI + deploys
└── .env.example
```

## Local development

```bash
# 1) install
npm install

# 2) run the backend (local HTTP server on :8787)
cp .env.example .env          # then edit YANDEX_API_KEY + YANDEX_FOLDER_ID
export $(grep -v '^#' .env | xargs)
npm run dev:backend

# 3) run the frontend (Vite on :5173, proxies /api to :8787)
npm run dev
```

Open http://localhost:5173 and you're in.

## API

All endpoints JSON in / JSON out. Base URL is the API Gateway domain in prod, `/api` in dev (proxied).

| Method | Path        | Body                                                      | Returns                                      |
| ------ | ----------- | --------------------------------------------------------- | -------------------------------------------- |
| GET    | `/health`   | —                                                         | `{ ok, service, time }`                      |
| POST   | `/capture`  | `{ content, kind?, tags?, source? }`                      | `{ item }`                                   |
| GET    | `/items`    | `?kind=&tag=&limit=`                                      | `{ items, total }`                           |
| POST   | `/plan`     | `{ horizon?: "today"\|"week", focus?, limit? }`           | `{ nextActions[], reasoning, ... }`          |
| POST   | `/decide`   | `{ decision, context?, options?[] }`                      | `{ pros[], cons[], risks[], recommendation, confidence }` |
| POST   | `/daily`    | `{ focus?, date? }`                                       | `{ summary, topPriorities[], schedule[] }`   |
| GET    | `/agent/tools`   | —                                                    | `{ enabled, tools }` (empty unless agent mode) |
| POST   | `/agent/execute` | `{ name, input? }`                                   | `{ ok, output? , error? }`                    |

## Security

- **All AI calls are server-side.** The frontend never holds the Yandex API key.
- Secrets are injected into the function as env vars — never committed.
- CORS is permissive by default (good for MVP). Tighten
  `Access-Control-Allow-Origin` in `backend/src/http.ts` before going public.

### Env vars

| Name                  | Where             | Required | Notes                                        |
| --------------------- | ----------------- | -------- | -------------------------------------------- |
| `YANDEX_API_KEY`      | backend           | yes      | Api-Key or IAM token                         |
| `YANDEX_FOLDER_ID`    | backend           | yes      |                                              |
| `YANDEX_BASE_URL`     | backend           | no       | default `https://llm.api.cloud.yandex.net`   |
| `YANDEX_MODEL_LITE`   | backend           | no       | default `yandexgpt-lite/latest`              |
| `YANDEX_MODEL_PRO`    | backend           | no       | default `yandexgpt/latest`                   |
| `ENABLE_AGENT_MODE`   | backend           | no       | `true` to enable MCP adapter                 |
| `MCP_SERVER_URL`      | backend           | no       | used only in agent mode                      |
| `VITE_API_BASE_URL`   | frontend (build)  | yes (prod) | API Gateway domain                         |

## Deployment

- Frontend → Cloudflare Pages: see [`deploy/cloudflare-pages.md`](deploy/cloudflare-pages.md)
- Backend  → Yandex Cloud Functions: see [`deploy/yandex-functions.md`](deploy/yandex-functions.md)
- Gateway  → OpenAPI spec: [`deploy/api-gateway.yaml`](deploy/api-gateway.yaml)
- CI / CD  → GitHub Actions: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

## Prompts

All prompts sent to YandexGPT live in a single file so they can be audited and iterated on: [`backend/src/prompts.ts`](backend/src/prompts.ts).

## MCP / OpenClaw

`backend/src/mcp/adapter.ts` exposes a minimal `MCPAdapter` interface
(`discoverTools` / `executeTool`). It does **not** require any MCP library at
runtime — plug in `@modelcontextprotocol/sdk` or an OpenClaw client later
without changing callers. Gated by `ENABLE_AGENT_MODE=false` (default).

## License

MIT.
