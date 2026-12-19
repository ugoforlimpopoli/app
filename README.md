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

## Deploy

CI pushes `ghcr.io/ugoforlimpopoli/app:<sha>` on every commit to `main`.
Deploys are manual through personal-infra (RUNBOOK section 9): pin the new tag
and digest in `services/ugo.compose.yaml`, then run `scripts/deploy.sh`.
