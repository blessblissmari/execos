# Cloudflare Pages — frontend deployment

ExecOS's frontend is a static Vite build. Deploy via Cloudflare Pages.

## Option A — Connect Git repo (recommended)

1. Log in to the Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select the `execos` repo.
3. **Build settings**:
   - Framework preset: **Vite**
   - Build command: `npm install && npm run build --workspace=frontend`
   - Build output directory: `frontend/dist`
   - Root directory: (leave blank — the monorepo is handled by the workspace command)
4. **Environment variables**:
   - `VITE_API_BASE_URL` = `https://<your-api-gateway-id>.apigw.yandexcloud.net`
5. Save & deploy. Every PR gets a preview URL automatically.

## Option B — Wrangler CLI

```bash
npm i -g wrangler
npm run build --workspace=frontend
wrangler pages deploy frontend/dist --project-name execos
```

## Option C — GitHub Actions

`.github/workflows/ci.yml` already includes a `deploy-frontend` job that publishes to Cloudflare Pages when these repo secrets are set:

- `CLOUDFLARE_API_TOKEN` — Pages:Edit token.
- `CLOUDFLARE_ACCOUNT_ID`
- `VITE_API_BASE_URL` — public URL of the Yandex API Gateway.

## SPA routing

A `_redirects` file is included in `frontend/public/` to make Cloudflare Pages route all paths back to `index.html`.
