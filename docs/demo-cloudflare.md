# Private Cloudflare demo

Last updated: 2026-12-11

## Running deployment

- URL: **https://typezilla-demo.robbiebow.com**
- Public entry point: existing Cloudflare Tunnel `Dev Local` (`b06eff8a-5252-485f-a6be-01fdb9cf7224`).
- Privacy: Nginx HTTP Basic Auth on `127.0.0.1:3200`; unauthenticated requests return 401. Credentials are not stored in the repository. The owner can read them locally from `/home/robbie/.config/typezilla-demo/basic-auth-credentials.txt`.
- Routing: Cloudflare → Nginx container `typezilla-demo-proxy` → Next on `127.0.0.1:3100` → Fastify on `127.0.0.1:3001` → MySQL database `typezilla_demo`.
- This demo depends on the workstation and Docker staying online. It is not a Pages/Workers-native deployment.

## Persistent local services

Systemd user units:

- `/home/robbie/.config/systemd/user/typezilla-demo-api.service`
- `/home/robbie/.config/systemd/user/typezilla-demo-web.service`

Useful commands:

```sh
systemctl --user status typezilla-demo-api typezilla-demo-web
systemctl --user restart typezilla-demo-api typezilla-demo-web
journalctl --user -u typezilla-demo-api -u typezilla-demo-web -n 100
```

The API's private environment is `/home/robbie/.config/typezilla-demo/api.env` (database URL and token secret). Nginx configuration is `/home/robbie/.config/typezilla-demo/nginx.conf`; the proxy container uses restart policy `unless-stopped`.

To rebuild and redeploy the UI:

```sh
cd /home/robbie/apps/typezilla/apps/web
systemctl --user stop typezilla-demo-web
corepack pnpm exec next build
systemctl --user start typezilla-demo-web
```

Playwright owns ports 3001/3100. Before running it, stop both demo services and restart them afterward:

```sh
systemctl --user stop typezilla-demo-web typezilla-demo-api
corepack pnpm e2e
systemctl --user start typezilla-demo-api typezilla-demo-web
```

## Data and accounts

The demo has its own migrated database and seeded taxonomy. Three `Demo:` bugs with comments were added for UI review. Seeded test users are documented in `apps/server/src/db/seedUsers.ts`; do not expose the demo publicly without replacing test credentials and reviewing registration policy.

The owner's `me@robbiebow.com` account was manually activated. Real outbound SMTP is not configured. Future account mail is routed to the workstation's Mailpit catcher on port 1026, with activation links based at the demo URL; this does not deliver email to real inboxes.

## Making it public later

Remove the Nginx Basic Auth requirement and point the tunnel directly to the Next service, or replace Nginx with Cloudflare Access. Before doing so, replace seeded credentials, review open registration and mail delivery, and document an update/backup policy. A fully Cloudflare-native deployment remains future work and would need Workers plus a container/database strategy rather than static Pages.

## UI milestone and verification

The Mozilla-inspired UI added header quick search, Open/Closed/All filters, sortable headers, compact responsive bug lists, grouped metadata, structured comment headers, accessible focus states, and English/Norwegian strings. `docs/plans/mozilla-inspired-ui.md` records scope and test strategy. `docs/ux-review-2026-12-11.md` records the Chrome DevTools review and final refinements.

Final local gates:

- `corepack pnpm test` — **181 files, 2276 passed, 0 failed**
- `corepack pnpm e2e` — **90 passed, 0 failed**
- `corepack pnpm typecheck`, `corepack pnpm lint`, `corepack pnpm format:check` — passed (lint retains the existing repository warnings)
- `corepack pnpm exec next build` from `apps/web` — passed
- Production search/filter/sort/detail/permalink/mobile checks and Chrome DevTools screenshots — passed
