# Environments

> The `.env` files and scripts below are not created yet. Set them up before or as part of the first ticket.

We use Vite modes. Each mode loads `.env` plus `.env.<mode>`.

| Environment | Mode | Backend | Command |
| --- | --- | --- | --- |
| Local development | `development` | Mocks or a local/dev backend | `npm run dev` |
| Unit tests | `test` | Mocks only | `npm run test` |
| QA | `qa` | QA backend | `npm run build:qa` (`tsc -b && vite build --mode qa`) |
| Staging | `staging` | Staging backend | `npm run build:staging` (`tsc -b && vite build --mode staging`) |
| Production | `production` | Production backend | `npm run build` |

Backend URLs are not known yet. Ask the user; do not make them up.

## Variables

| Name | Purpose |
| --- | --- |
| `VITE_APP_ENV` | Environment name |
| `VITE_API_BASE_URL` | Backend base URL |
| `VITE_ENABLE_MOCKS` | `true` to serve mocked API responses in the browser |

## Rules

- Read variables in one typed module, `src/config/env.ts`, which fails fast if a required one is missing. Do not use `import.meta.env` elsewhere.
- Commit `.env.example` and the non-secret `.env.<mode>` files. Personal overrides go in `*.local` files, which are already ignored by git.
- `VITE_` variables are embedded in the bundle and are public. Never put secrets in them.
- Mocks must never be enabled in staging or production.
