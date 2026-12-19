# Aula UGO app

PWA for the volunteer-run UGO study room: shift calendar, live opening status,
presence check-in via QR code, Web Push notifications. See [SPEC.md](SPEC.md).

- `src/` — Rust server (axum + SQLite): JSON API, SSE status stream, Authentik OIDC, Web Push, midnight reset and 20:00 reminder.
- `web/` — Preact + Vite PWA, served by the same binary.

## Develop

```sh
nix develop --command cargo test
cp .env.example .env   # fill in; for local dev set PUBLIC_URL=http://localhost:5173
nix develop --command bash -c 'set -a; . ./.env; cargo run'   # :8080
nix develop --command bash -c 'cd web && npm ci && npm run dev'  # :5173, proxies /api and /auth
```

Session cookies are `Secure`, so login only works over HTTPS (or `localhost` in Chrome/Firefox).

## Release

Versions follow [SemVer](https://semver.org/); changes are recorded in [CHANGELOG.md](CHANGELOG.md).

1. Move the `Unreleased` entries under a new `## [x.y.z] - YYYY-MM-DD` heading and update the links at the bottom.
2. Set the same version in `Cargo.toml` and `web/package.json` (then `cargo check` to refresh `Cargo.lock`).
3. Commit, then `git tag vX.Y.Z && git push origin main vX.Y.Z`.

CI checks that the tag matches all three files, pushes `ghcr.io/ugoforlimpopoli/app:X.Y.Z` (and `:X.Y`),
and creates a GitHub release with the changelog section as notes. Every commit on `main` also gets `:sha-<short>`.

## Deploy

Manual, through personal-infra (RUNBOOK section 9): pin the release tag and its
digest in `services/ugo.compose.yaml`, then run `scripts/deploy.sh`.
