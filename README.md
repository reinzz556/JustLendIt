# Just Lend It

**Borrow Nearby. Share Freely.** A neighborhood lending community built with Next.js, TypeScript, Prisma, and local SQLite.

## Current implementation

- Email/password registration, emailed OTP verification, login/logout, password reset, server-backed sessions, and SQLite-backed throttling.
- Editable profile and privacy controls, browser-consent location, radius preferences, public profile, and private coordinates.
- Item create/list/archive/availability, validated raster uploads re-encoded to WebP, and item history.
- Quest creation/discovery by Haversine radius, conditional atomic claim, lender item matching, owner acceptance/rejection, handover confirmation by both parties, return request/confirmation, disputes, event history, internal notifications, and a basic admin moderation view with audit records.
- Separate backend ledgers for Peminjam Handal and Peminjamkan Handal. Trust score and a limited internal late-return flag are described in [docs/TRUST-SYSTEM.md](docs/TRUST-SYSTEM.md).
- Private `/api/health`, security response headers, local backups, and PM2 configs for the app and backup worker.

Still incomplete: automated end-to-end/integration and race tests; admin bootstrap and full user/item/Quest moderation screens; report/block UI; review flow; verified-dispute policy and risk appeal/correction; private messaging and agreed handover location; outbound email notifications beyond OTP; deployment verification on the VPS/domain; off-server backup and recovery verification. The landing page has no generated stats. The dashboard now reads signed-in account data from SQLite.

## Local development

Requires Node.js 20+, npm, Python 3, and a local writable filesystem.

```bash
npm ci
cp .env.example .env
mkdir -p prisma/data storage/items storage/profiles storage/transactions logs
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Local development may use Next's default development port. Production must use port **5066** and `npm run start:prod` or the provided PM2 ecosystem. Do not start a second listener if 5066 is already occupied.

## Environment

Set a random `AUTH_SECRET` at least 32 characters long and set SMTP password privately. Do not commit `.env`.

```dotenv
DATABASE_URL="file:./data/justlendit.db"
SMTP_HOST="mx1.ruang.email"
SMTP_PORT="465"
SMTP_USER="noreply-jli@ryuu-dev.my.id"
SMTP_PASSWORD=""
SMTP_SECURE="true"
SMTP_FROM="Just Lend It <noreply-jli@ryuu-dev.my.id>"
AUTH_SECRET="replace-with-a-random-secret-at-least-32-characters"
APP_URL="https://justlendit.ryuu-dev.my.id"
PORT="5066"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=""
```

The documented mailbox uses implicit SSL/TLS on port 465. Google Maps is optional and not required to run the app. Prisma resolves `file:./data/justlendit.db` relative to `prisma/schema.prisma`, so the actual file is `prisma/data/justlendit.db`. Keep that path persistent.

## Database and migrations

Migrations are under `prisma/migrations`. Check with `npx prisma migrate status`; deploy existing migrations with `npx prisma migrate deploy`. Do not run `migrate reset` on a database with user data. Current local migrations: auth/OTP/session schema, product core/privacy schema, and transaction event idempotency.

## Admin bootstrap

The first admin is `official@ryuu-dev.my.id`. Create/promote it only through the explicit command, with a private temporary password:

Run `npm run admin:bootstrap` in a private terminal; it prompts for a password without echoing it. The password must be at least 16 characters. The script refuses to bootstrap an already active admin. Do not put the password in source, shell history, or README.

## Testing and build

```bash
npm test
npx tsc --noEmit
npx prisma migrate status
npm run build
npm audit --omit=dev
```

Current automated tests cover OTP primitives and Haversine distance only. Unauthenticated route checks returned 401 for user data APIs and 403 for the admin API. They do not yet cover the listed auth, claim-race, transaction, admin, or browser-to-inbox scenarios. A live SMTP delivery was accepted by the mail server; inbox placement depends on SPF/DKIM/DMARC and provider reputation. `npm audit` still reports high advisories in Prisma 6 CLI transitive dependencies; the automatic fix requires a Prisma major upgrade and was not forced.

## Storage and backups

Uploads are limited to JPEG/PNG/WebP signatures, 5 MB each, four photos per item, randomized names, WebP re-encoding, and storage outside `public/`. Keep `storage/` persistent.

The backup worker is configured for SQLite online backups every six hours, storage archives daily, and local rotation under `/var/backups/just-lend-it` (28 DB snapshots, 7 storage archives, 4 weekly copies). Configure that directory on persistent storage with restricted permissions. Local backup is not off-server protection.

```bash
npm run backup
npm run backup:verify
npm run backup:restore -- --confirm --target /new/path/db.sqlite3 --storage-target /new/path/storage
```

Restore requires explicit confirmation and new targets; it refuses to overwrite existing targets. A local restore to staging was integrity-checked. Production/off-server recovery has not been verified. See [docs/BACKUP.md](docs/BACKUP.md).

## Production deployment

Production target is `https://justlendit.ryuu-dev.my.id`, Ubuntu 24.04, PM2, and port `5066`. The app binds to `0.0.0.0:5066`. `ecosystem.config.cjs` defines `just-lend-it` and `just-lend-it-backups`.

```bash
npm ci
npm run backup
npm run backup:verify
npx prisma migrate deploy
npm run build
mkdir -p logs
pm2 start ecosystem.config.cjs --only just-lend-it,just-lend-it-backups
curl -fsS http://127.0.0.1:5066/api/health
pm2 save
```

Do not change parent Nginx, SSL, DNS, or reverse proxy. Check port ownership before startup. This deployment was started with PM2 on 2026-12-23. Local and HTTPS domain health endpoints returned healthy, and the app listens on `0.0.0.0:5066`. Parent infrastructure was not modified. This does not verify every product workflow or reboot recovery; full integration coverage and moderation/risk features remain incomplete. Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/SECURITY.md](docs/SECURITY.md), [docs/TRANSACTION-FLOW.md](docs/TRANSACTION-FLOW.md), and [docs/TRUST-SYSTEM.md](docs/TRUST-SYSTEM.md).
