# Architecture

- Next.js App Router pages and route handlers live in `src/app`.
- Domain modules are in `src/lib`: Prisma client, auth, SMTP email, location math, and validated local image storage.
- SQLite is owned by Prisma. With `DATABASE_URL=file:./data/justlendit.db`, Prisma resolves the file relative to `prisma/schema.prisma`, at `prisma/data/justlendit.db`.
- Local images are decoded and re-encoded as WebP with Sharp, then stored under `storage/items` or `storage/profiles`. Item images are served through an authenticated route.
- One PM2 app serves Next.js on `0.0.0.0:5066`; a separate PM2 worker runs SQLite-safe backups.
- Location coordinates remain server-side. Quest responses return rounded distance estimates only.
