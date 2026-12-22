# loan-web-app

Panels for payment plans, the options a customer can choose to split a purchase, and for the customer's loans. Built with React, TypeScript and Vite.

## What it does

The app can:

- List the payment plans, include retired ones and filter by purchase amount.
- Create a plan: the "New plan" button at the top right of the table opens the form in a popup, which closes when the plan is created.
- Retire a plan, after confirming in a small centred popup. Plans are never edited or deleted.
- Get a quote: enter a purchase amount and optionally a start date, see the payment plans the backend offers as cards, select one and see the payment schedule the backend calculates. The app has three panels, public, customer and operator, chosen with the buttons in the header. It opens on the public panel: a welcome, a short "how it works", the quote screen as "Try it" and a "Go to customer section" button (placeholder copy, OPEN_QUESTIONS.md #14); the plans are in the operator panel.
- Choose a customer or create one, from the customer panel: a selector (a custom dropdown drawn with the theme, as the system's own list cannot be styled) with the names of the customers and a "New customer" button that opens a popup with the user's data (first name, last name, age and email; the backend gives the id). Until one is created, a message asks for it.
- See a customer's panel: a welcome with their name and information, and their loans, newest first, each with the name of its plan (a retired plan shows its code). The "Show" button of a loan shows its installments and whether each is paid. On narrow screens the loan and its installments are one card, with the installments as a numbered timeline. 
- Take a new loan, from the customer panel, in a popup of three steps: the amount, which the backend approves or declines; a plan among those it accepts, with its payment schedule; and a summary with "I want it", which creates the loan and lists it.

## Quick start

You need Node 24.15 or later.

```sh
npm install
npm run dev
```

Open the address it prints. By default the data is mocked, so no backend is needed, and reloading the page resets it.

## What you should know

- **No business rules live in the frontend.** The form sends what was typed, even if it is empty, and shows the sentences the backend answers with. See the golden rule in [docs/AGENTS.md](docs/AGENTS.md).
- **Only reading has been tried against a real backend.** Creating and retiring plans, quotes, credit decisions and new loans have only run against mocks. The API is described in `specs/LOAN_WEB_APP_3/spec.md` and, with the backend running, at `http://localhost:8080/loan-app/swagger-ui/index.html`.
- **Quotes are calculated by the backend** (`specs/LOAN_WEB_APP_8/spec.md`). The app converts dollars to cents and formats the answer; the mock does not calculate, it answers the spec's example and a fixed quote.
- **There is no login screen.** Sign-in is a cookie holding a token, and a gateway turns it into the operator header. Locally the app sends operator 1 itself.
- **Which customer is shown** is the one chosen in the selector of the customer panel. No endpoint lists users, so the list only holds the customers created in the app since it was opened (it is lost on reload). The app sends the chosen customer's id as `Requesting-User-Id` on their requests locally and, with `VITE_SEND_REQUESTING_USER=true`, in production too, where there is no gateway yet (anyone who opens the app can act as any user; OPEN_QUESTIONS.md #16). Creating a customer sends operator 1 (`VITE_DEV_OPERATOR_ID`) locally, although the backend's description says that call needs no user header.
- **The merchant of a new loan** is `VITE_DEFAULT_MERCHANT_ID` (1), until the purchase says which merchant it is. The loan starts today.
- **QA, staging and production URLs are placeholders** (`*.invalid`).
- **Check [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md)** before going live, in particular CSRF protection.
- **Money is in US dollars.** The API uses cents, and basis points for interest rates.

## Using a local backend

The dev server forwards `/loan-app` to `http://localhost:8080`. To turn the mocks off, create `.env.development.local`:

```
VITE_ENABLE_MOCKS=false
```

Then restart `npm run dev`. The app removes the mock worker that earlier mocked sessions left in the browser. For a local backend on another address, set it on the command line (it is not read from `.env` files):

```sh
BACKEND_PROXY_TARGET=http://localhost:9090 npm run dev
```

The backend must serve the `/loan-app` context path. If user 1 is not an operator there, add `VITE_DEV_OPERATOR_ID=<id>` to the same file. Plans cannot be deleted, so whatever you create stays in that database.

More in [docs/environments.md](docs/environments.md).

## Checks

| Command | What it runs | When |
| --- | --- | --- |
| `npm run test` | Unit tests | While working |
| `npm run verify` | Lint, tests with 100% coverage, build, security checks, Sonar | Before a task is finished |
| `npm run test:e2e:chrome` | End-to-end tests in Chrome only | After you have checked the work and asked for tests |
| `npm run verify:close` | `verify` plus end-to-end tests in every setup | When the user says everything is ready |

`verify` needs some setup:

- **Docker** running, for the security checks ([docs/security.md](docs/security.md)).
- **SonarQube** running at `http://localhost:9000`, with `SONAR_TOKEN` set in your shell profile, never in this repository ([docs/sonar.md](docs/sonar.md)).

End-to-end tests also need Microsoft Edge and, once per machine:

```sh
npx playwright install chromium webkit
```

## How we work

A backend spec comes in, and the frontend for it is built as a ticket in `specs/LOAN_WEB_APP_<number>/`. The rules are in [docs/AGENTS.md](docs/AGENTS.md), with guides on [React](docs/react-best-practices.md), [styling](docs/styling.md), [testing](docs/testing.md), [QA](docs/qa.md) and [tickets](docs/tickets.md).

## Project layout

```
src/app/        app shell
src/features/   one directory per feature
src/shared/     API client, components, theme
src/config/     environment settings
src/mocks/      mock backend
e2e/            end-to-end tests
specs/          tickets
docs/           guides
```

## Deploying

`npm run build` makes the static app in `dist/`. In production it is served under `/loan-app-web/` (`VITE_BASE_PATH` in `.env.production`) and calls the API at the relative path `/loan-app`, so both must be reached at the same address (no CORS needed).

The server already runs Caddy on port 8080 for its other apps. [deploy/Caddyfile](deploy/Caddyfile) is that server's Caddyfile (`/home/claude/apps/etc/Caddyfile`) with the web app added: it serves the files of `dist/` from `/home/claude/apps/loan-app-web` at `/loan-app-web`, and the existing `/loan-app/*` block already passes the API on to the backend. Check it against the file on the server before using it, because the server's copy may have changed. Caddy runs with `admin off`, so a change needs the Caddy process restarted, which briefly interrupts the other apps. The page that lists the apps (`/home/claude/apps/portal/index.html`) needs a link to the web app.

The header `Requesting-User-Id` is sent by the app itself (`VITE_SEND_REQUESTING_USER=true` and `VITE_DEV_OPERATOR_ID=1` in `.env.production`), because there is no gateway yet. That gives no protection: anyone who opens the app can act as any user, including the operator (OPEN_QUESTIONS.md #1, #2 and #16).
