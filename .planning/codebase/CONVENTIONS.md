# CONVENTIONS.md

## Code Style

- **Linter:** Oxlint (configured in `.oxlintrc.json`)
- **Formatter:** Oxfmt (configured in `.oxfmtrc.json`)
- Run `pnpm run lint` to check, `pnpm run format` to fix

## TypeScript

- Strict mode enabled (check `config/tsconfig.*.json`)
- Use `zod` for runtime validation
- Prefer `interface` over `type` for object shapes
- Use explicit return types on exported functions

## File Organization

- Tests alongside source: `foo.ts` + `foo.test.ts`
- Shared utilities in `src/shared/`
- Main-process-only in `src/main/`
- Renderer-only in `src/renderer/src/`
- No generic "utils" or "helpers" files — name by purpose

## Error Handling

- Use typed errors where possible
- Log with context before throwing
- Electron main errors → `src/main/observability/`

## Async Patterns

- Prefer `async/await` over `.then()` chains
- Use `try/catch` with meaningful error messages
- Never swallow errors silently

## React Conventions

- Functional components with hooks
- Co-locate component styles when using Tailwind
- shadcn components preferred (defined in `components.json`)
- Use `lucide-react` for icons

## Git Conventions

- Commit messages: Conventional Commits style
- Hook: Husky + lint-staged (`.husky/`, `lint-staged` in package.json)
- Never commit secrets — use environment variables

## Module Structure

- Main process: `src/main/<feature>/`
- Shared: `src/shared/<feature>.ts` (co-located tests)
- Renderer: `src/renderer/src/<feature>/`
- No circular dependencies between process boundaries
