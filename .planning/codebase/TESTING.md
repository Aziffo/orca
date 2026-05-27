# TESTING.md

## Test Framework

- **Vitest** for unit tests (`vitest 4.1`)
- **Playwright** for E2E tests (`@playwright/test 1.59`)
- Config: `config/vitest.config.ts`

## Unit Tests

Run with:
```bash
pnpm run test
```

Test files colocated: `foo.ts` + `foo.test.ts`

Key test files:
- `src/main/persistence.test.ts` (155K)
- `src/main/updater.test.ts` (73K)
- `src/main/hooks.test.ts` (25K)
- `src/main/terminal-history.test.ts` (13K)

## E2E Tests

Run with:
```bash
pnpm run test:e2e              # headless
pnpm run test:e2e:headful       # headed
pnpm run test:e2e:computer      # computer use tests
```

Config: `tests/playwright.config.ts`
Projects: `electron-headless`, `electron-headful`

## Computer Use Smoke Tests

```bash
pnpm run smoke:computer
```

## Test Utilities

- `@stablyai/playwright-test 2.1` — Custom Playwright matchers
- `src/cli/test-fixtures.ts` — CLI test fixtures

## CI/CD

- Husky pre-commit hooks (`.husky/`)
- lint-staged on staged files
- No test runs in CI pre-commit (developer responsibility)

## Coverage

No explicit coverage threshold. Focus on critical path testing.
