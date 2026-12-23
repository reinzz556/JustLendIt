# Deployment (Ubuntu 24.04 container)

This repository does not modify parent Nginx, SSL, DNS, or proxy settings. The app listens on `0.0.0.0:5066` only. Confirm that port 5066 is free before starting; do not kill another process to free it.

1. Set production `.env` privately with the values in `.env.example`; use a random AUTH_SECRET. Keep `DATABASE_URL=file:./data/justlendit.db` (SQLite path resolves under `prisma/`).
2. Ensure `prisma/data`, `storage`, `logs`, and `/var/backups/just-lend-it` are persistent and writable by the app user. The backup directory should be outside the app directory.
3. Before updates, run `npm run backup` and `npm run backup:verify`.
4. Run `npm ci`, `npx prisma migrate deploy`, and `npm run build`.
5. Check `ss -ltnp | grep ':5066'`; if occupied, stop and identify the owner without killing it.
6. Start only these configured processes: `pm2 start ecosystem.config.cjs --only just-lend-it,just-lend-it-backups`; then verify `pm2 describe just-lend-it`, `curl -fsS http://127.0.0.1:5066/api/health`, and `curl -fsSI https://justlendit.ryuu-dev.my.id`.
7. Run `pm2 save` only after verifying the added entries. Never use `pm2 delete all` or change parent Nginx.

Rollback: make another backup first. Revert app code to the previous release and restart only the Just Lend It app. Schema rollback is not automatic; restore requires explicit `--confirm` and new target paths, then an operator-managed switch. On 2026-12-23 the app and backup worker were started in PM2, port 5066 was verified, and the local plus HTTPS health endpoints returned healthy. This verifies process/domain reachability, not every product workflow or reboot recovery.
