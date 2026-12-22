# Environments

We use Vite modes. Each mode loads `.env` plus `.env.<mode>`.

| Environment | Mode | Backend | Command |
| --- | --- | --- | --- |
| Local development | `development` | Mocks or a local/dev backend | `npm run dev` |
| Unit tests | `test` | Mocks only | `npm run test` |
| QA | `qa` | QA backend | `npm run build:qa` |
| Staging | `staging` | Staging backend | `npm run build:staging` |
| Production | `production` | Production backend | `npm run build` |

The QA, staging and production URLs in the `.env.*` files are placeholders (`*.invalid`) because the real ones are not known yet. Ask the user; do not make them up.

## Variables

| Name | Purpose |
| --- | --- |
| `VITE_APP_ENV` | Environment name |
| `VITE_API_BASE_URL` | Backend base URL, including the `/loan-app` context path |
| `VITE_ENABLE_MOCKS` | `true` to serve mocked API responses in the browser |
| `VITE_BASE_PATH` | Optional, read by `vite.config.ts` only: the path the built app is served from, with slashes at both ends (production: `/loan-app-web/`). Left out, the root of the site |
| `VITE_DEFAULT_MERCHANT_ID` | The merchant of the loans taken in the app. Required |
| `VITE_SEND_REQUESTING_USER` | Optional, `true` to make the app send `Requesting-User-Id` itself (the chosen customer's id, or the operator's) where there is no gateway. Always on in development and test. Anyone who opens the app can then act as any user: only for a deployment with no login |
| `VITE_DEV_OPERATOR_ID` | Optional: the operator sent as `Requesting-User-Id` on the operator's requests. Development and test, or where `VITE_SEND_REQUESTING_USER` is `true` |

## Sign-in and the local backend

Sign-in is a cookie holding a token. A gateway in QA, staging and production reads it and sets the operator header; the app sends the cookie and never reads it. Until there is a gateway, production has `VITE_SEND_REQUESTING_USER=true`, so the app names the user itself; that is no protection, because anyone can send any id.

In development the dev server proxies `/loan-app` to `http://localhost:8080`. To use the real local backend instead of mocks, put `VITE_ENABLE_MOCKS=false` in `.env.development.local`. For another address, set `BACKEND_PROXY_TARGET` in the shell that runs the dev server.

With mocks off, the app removes a mock service worker that an earlier mocked session left in the browser.

## Rules

- Read variables in one typed module, `src/config/env.ts`, which fails fast if a required one is missing. Do not use `import.meta.env` elsewhere.
- Commit `.env.example` and the non-secret `.env.<mode>` files. Personal overrides go in `*.local` files, which are already ignored by git.
- `VITE_` variables are embedded in the bundle and are public. Never put secrets in them.
- Mocks must never be enabled in staging or production. `env.ts` rejects it, and those builds drop the mock code and service worker.
