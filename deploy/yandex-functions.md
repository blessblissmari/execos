# Yandex Cloud Functions — backend deployment

The backend is a single Node.js Yandex Cloud Function that handles all routes
(`/capture`, `/items`, `/plan`, `/decide`, `/daily`) via an internal router.

## Prerequisites

- `yc` CLI installed and authenticated (`yc init`).
- A folder and service account with these roles:
  - `serverless.functions.admin`
  - `api-gateway.admin` (if you want to deploy the gateway too)
  - `ai.languageModels.user` (to call YandexGPT)

## 1. Build & package

```bash
npm install
npm run package --workspace=backend
# produces backend/function.zip
```

## 2. Create the function

```bash
yc serverless function create --name execos-api \
  --description "ExecOS backend API"
```

Note the function ID output (`FUNCTION_ID`).

## 3. Create a version

```bash
yc serverless function version create \
  --function-name execos-api \
  --runtime nodejs18 \
  --entrypoint dist/handler.handler \
  --memory 256m \
  --execution-timeout 30s \
  --source-path backend/function.zip \
  --environment YANDEX_API_KEY=... \
  --environment YANDEX_FOLDER_ID=... \
  --environment ENABLE_AGENT_MODE=false
```

## 4. Make the function invokable by the gateway

```bash
yc serverless function allow-unauthenticated-invoke execos-api
```

(Or attach a service account with `serverless.functions.invoker`.)

## 5. Environment variables

| Name                  | Required | Description                                         |
| --------------------- | -------- | --------------------------------------------------- |
| `YANDEX_API_KEY`      | yes      | Yandex API key or IAM token with access to YandexGPT |
| `YANDEX_FOLDER_ID`    | yes      | Yandex Cloud folder ID                              |
| `YANDEX_BASE_URL`     | no       | Defaults to `https://llm.api.cloud.yandex.net`      |
| `YANDEX_MODEL_LITE`   | no       | Defaults to `yandexgpt-lite/latest`                 |
| `YANDEX_MODEL_PRO`    | no       | Defaults to `yandexgpt/latest`                      |
| `ENABLE_AGENT_MODE`   | no       | `true` to enable the MCP adapter                    |
| `MCP_SERVER_URL`      | no       | MCP server URL (only used when agent mode is on)    |

## 6. API Gateway

See `deploy/api-gateway.yaml` for a ready-to-upload OpenAPI 3 spec that maps
each route to the function:

```bash
yc serverless api-gateway create --name execos-gw \
  --spec=deploy/api-gateway.yaml \
  --description="ExecOS API"
```

The command prints a `domain` like `d5d...apigw.yandexcloud.net`. Use that as
`VITE_API_BASE_URL` for the frontend.
