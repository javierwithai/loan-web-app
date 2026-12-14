# Unit testing

## Tooling

> Not installed yet. Set this up before or as part of the first ticket.

- **Vitest**: test runner, shares the Vite config
- **React Testing Library** with `@testing-library/user-event` and `@testing-library/jest-dom`
- **jsdom**: DOM environment
- **MSW (Mock Service Worker)**: mocks the backend at the network level

Planned scripts: `npm run test` (single run), `npm run test:watch`, `npm run test:coverage`.

## Mocking rules

- Unit tests never reach a real backend or the internet.
- Mock HTTP with MSW. Handlers live in `src/mocks/handlers/`, fixtures in `src/mocks/fixtures/`.
- Build mocks from the ticket's `spec.md`, typed with the same types as the app code, so drift fails the type check.
- Fail tests on unhandled requests (`onUnhandledRequest: 'error'`).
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

Target at least 80% of lines and branches on new code. Coverage is a floor, not proof of quality. Never weaken or skip a test just to make it pass.
