# React best practices

## Project structure

Organize by feature, not by file type.

```
src/
  app/            # app shell, providers, routing
  features/
    <feature>/
      api/        # request functions and API types
      components/
      hooks/
      index.ts    # public surface of the feature
  shared/         # reusable components, hooks, utilities, API client
  config/         # typed environment config
  mocks/          # mock handlers and fixtures
  test/           # test setup and helpers
```

A feature imports from `shared/` or another feature's `index.ts`, never from another feature's internals.

## Components

- Function components and hooks only.
- One main component per file, `PascalCase.tsx`. Hooks are `useThing.ts`.
- Keep components small. Move non-trivial logic into hooks or plain functions.
- Type props explicitly. Prefer composition (`children`, slots) over many boolean props.
- Use stable, unique `key`s, not array indexes for lists that can change.
- Follow the Rules of Hooks.

## State

- Keep state as local as possible; lift it only when needed.
- Derive values during render instead of copying them into state.
- Use effects only to synchronize with external systems, not to respond to events or compute values. Always clean up.
- Keep server data separate from UI state. If several screens need caching or refetching, propose a server-state library (such as TanStack Query) in the ticket plan.

## TypeScript

- No `any`. Use `unknown` and narrow.
- Use `import type` for type-only imports (`verbatimModuleSyntax` is on).
- No `enum`, namespaces or constructor parameter properties (`erasableSyntaxOnly` is on). Use union types.
- API types mirror the backend spec exactly. Map to UI models in one place if the shapes differ.

## Data and API

- All HTTP calls go through one client in `shared/`. Components never call `fetch` directly.
- Every data view handles loading, error, empty and success states.
- The frontend does not validate input. It sends what the user typed, converted to the API's units where possible, and shows the backend's error sentences (see the golden rule in AGENTS.md).
- Cancel or ignore stale requests.

## Accessibility

- Semantic HTML first; ARIA only when HTML is not enough.
- Every input has a label. Everything works with a keyboard and has visible focus.
- Images have meaningful `alt` text, or `alt=""` if decorative.

## Performance

- Measure before optimizing. Add `useMemo`, `useCallback` or `memo` only for a demonstrated problem.
- Lazy-load routes and heavy components.

## Security

- No `dangerouslySetInnerHTML` without sanitizing.
- No secrets or sensitive data in code, logs or `localStorage`.
- Add `rel="noreferrer"` to links that open a new tab.

## Dependencies

Justify every new dependency in the ticket plan.
