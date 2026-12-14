# Unit testing

## Tooling

- **Vitest**: test runner, shares the Vite config
- **React Testing Library** with `@testing-library/user-event` and `@testing-library/jest-dom`
- **jsdom**: DOM environment
- **MSW (Mock Service Worker)**: mocks the backend at the network level

Scripts: `npm run test` (single run), `npm run test:watch`, `npm run test:coverage`. Global setup is in `src/test/setup.ts`; the mock server is `src/mocks/server.ts`.

## Mocking rules

- Unit tests never reach a real backend or the internet.
- Mock HTTP with MSW. Handlers live in `src/mocks/handlers/`, fixtures in `src/mocks/fixtures/`.
- Build mocks from the ticket's `spec.md`, typed with the same types as the app code, so drift fails the type check.
- Fail tests on unhandled requests (`onUnhandledFrame: 'error'` in MSW 3).
- Reset handlers and mocks after each test.
- Use `vi.mock` / `vi.fn` for module boundaries such as time, storage or third-party SDKs. Do not mock the component under test or React.

## What to test

- Each acceptance criterion in the ticket.
- Loading, success, empty and error states, including every error response in the spec.
- User interactions and form validation.
- Hooks and utilities with real logic, including edge cases.

## How to write tests

- Test behavior the user can observe, not implementation details.
- Query by role and label first; use `data-testid` as a last resort.
- Use `userEvent` over `fireEvent`, and `findBy*` for async UI. No arbitrary timeouts.
- Keep tests independent and deterministic (control time and randomness).
- Place tests next to the code: `Component.test.tsx`.
- A bug fix starts with a test that fails without the fix.

## Coverage

100% of lines, branches, functions and statements, enforced by the thresholds in `vite.config.ts`.

- Excluded: test files, `src/test/**` and `*.d.ts`. Any other exclusion or ignore comment needs a reason and the user's approval.
- Coverage shows that code ran, not that it was checked. Every test must assert behavior; do not write tests only to touch lines.
- Delete unreachable code instead of testing around it.
- Never weaken or skip a test just to make it pass.
