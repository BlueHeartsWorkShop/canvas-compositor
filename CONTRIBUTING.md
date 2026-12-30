# Contributing to canvas-compositor

## Support Matrix

- **Node**: `>=20`
- **Package manager**: `pnpm` (v10+)
- **Platform**: Cross-platform (Linux, macOS, Windows via WSL)

## Getting Started

```bash
# 1. Install dependencies (frozen lockfile)
pnpm install --frozen-lockfile

# 2. Type-check the project
pnpm typecheck

# 3. Run the test suite
pnpm test

# 4. Build the package
pnpm build
```

## Workflow

| Command | Description |
|---|---|
| `pnpm install --frozen-lockfile` | Install exact dependency versions |
| `pnpm typecheck` | Run `tsc --noEmit` |
| `pnpm test` | Run `vitest run` |
| `pnpm build` | Run `tsup` to generate dist/ |
| `pnpm check:pack` | Run `publint` and `attw` for packaging checks |

## Pull Request Checklist

- [ ] Code follows the existing style (see `src/index.ts` conventions)
- [ ] New types/interfaces are exported from `src/index.ts`
- [ ] `pnpm typecheck` passes
- [ ] `pnpm test` passes with no new failures
- [ ] `pnpm build` succeeds
- [ ] Documentation (README, docs/) is updated if surface/API changes
- [ ] Commit message follows conventional commits (optional but appreciated)

## CI Reference

This project uses GitHub Actions. The full CI workflow is located at `.github/workflows/ci.yml`.
