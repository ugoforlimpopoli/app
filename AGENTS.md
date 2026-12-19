# Aula UGO app — agent guide

Rust (axum + sqlx/SQLite) backend in `src/`, Preact/Vite PWA in `web/`. Product behaviour: `SPEC.md`; living specs: `openspec/specs/`.

## Tooling
All tools are pinned in `flake.nix`. Run them inside the dev shell: `nix develop --command <tool> …`
(cargo, npm, `openspec`, `gitnexus`, `impeccable`). Never install another copy or use `npx <tool>@latest`;
where the GitNexus section below says `node .gitnexus/run.cjs` or `npx gitnexus@latest`, use `nix develop --command gitnexus` instead.

## Workflow
- **Spec-driven (OpenSpec).** Any change to behaviour starts as a change proposal: `/openspec-propose`, then `/openspec-apply-change`, then `/openspec-archive-change`. Typos, refactors and dependency bumps don't need one.
- **Unclear plan?** Run `/grill-me` before proposing.
- **UI work** (`web/`): use the `impeccable` skill (`/impeccable critique`, `/impeccable polish`); run `/impeccable init` once to create the design context.
- **Lean code.** The ponytail plugin is enabled in `.claude/settings.json`: smallest complete change.

## Commits
[Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, imperative, lower case.
Types: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`. Scopes: `api`, `web`, `db`, `push`, `infra`.
Breaking changes: `!` after the type plus a `BREAKING CHANGE:` footer. Releases: `chore(release): x.y.z`.

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

This project is indexed by GitNexus as **app** (265 symbols, 688 relationships, 22 execution flows).

> Index stale? Run `node .gitnexus/run.cjs analyze --index-only` from the project root — it auto-selects an available runner. No `.gitnexus/run.cjs` yet? Bootstrap with `npx`, `bunx`, or `pnpm dlx` — e.g. `bunx gitnexus@latest analyze` (npm 11 npx crash; #1939).

## Always Do

- **MUST run impact before editing.** Use `impact({target: "symbolName", direction: "upstream"})` or `node .gitnexus/run.cjs impact "symbolName" --direction upstream --repo .`; report callers, processes, and risk. Never substitute grep for graph analysis.
- **MUST analyze graph changes before committing.** Use `detect_changes({scope: "all"})` (MCP) or `node .gitnexus/run.cjs detect-changes --scope all --repo .` (CLI fallback). `partial: true` or `truncated: true` is not a clean check — a zero means unseen, not unaffected; re-run it. For regression review: `detect_changes({scope: "compare", base_ref: "main"})` or `node .gitnexus/run.cjs detect-changes --scope compare --base-ref "main" --repo .`.
- MUST warn on HIGH/CRITICAL `risk` pre-edit; never use `riskSharedAxes` to waive a HIGH/CRITICAL `risk` warning. Compare File/symbol: MCP File omits axes; Graph-RAG expands File.
- **MUST treat `risk: UNKNOWN` as unresolved, not as low.** An empty caller set is not evidence the symbol is unused — it can also mean the callers are not resolvable by the index (plain-object property access, dynamic dispatch, cross-language calls). `impact` pairs `UNKNOWN` with a `riskNote` saying so. Confirm with a text search before treating the symbol as safe to change or delete; do not proceed on the strength of a zero.
- **MUST use `query({search_query: "concept"})` for concepts/flows, `context({name: "symbolName"})` for a named symbol, or `impact` for blast radius, on read-only callers, dependencies, imports, or execution flow.** Graph first; text search only for empty/`UNKNOWN`/literals.
- For security review, `explain({target: "fileOrSymbol"})` lists taint findings (source→sink flows; needs `analyze --pdg`).

## Never Do

- NEVER edit a function, class, or method before MCP/CLI impact analysis.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis, and never read `UNKNOWN` as an all-clear — it means the walk could not answer, which is the one verdict that requires confirming by other means.
- NEVER rename symbols with find-and-replace — use `rename` which understands the call graph.
- NEVER commit before MCP/CLI graph change analysis.

## Resources

| Resource | Use for |
| --- | --- |
| `gitnexus://repo/app/context` | Codebase overview, check index freshness |
| `gitnexus://repo/app/clusters` | All functional areas |
| `gitnexus://repo/app/processes` | All execution flows |
| `gitnexus://repo/app/process/{name}` | Step-by-step execution trace |

## CLI

| Task | Read this skill file |
| --- | --- |
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->
