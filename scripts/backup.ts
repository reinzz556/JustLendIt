import { loadEnvConfig } from "@next/env";
import { spawnSync } from "node:child_process";
import path from "node:path";
loadEnvConfig(process.cwd());
const command = process.argv[2] || "help",
  python = process.env.PYTHON || "python3",
  backupDir = process.env.JLI_BACKUP_DIR || "/var/backups/just-lend-it",
  dbUrl = process.env.DATABASE_URL || "file:./data/justlendit.db",
  dbPath = path.resolve(process.cwd(), "prisma", dbUrl.slice("file:".length));
if (!dbUrl.startsWith("file:"))
  throw new Error("Backup requires a local SQLite DATABASE_URL.");
const r = spawnSync(
  python,
  [
    path.join(process.cwd(), "scripts/backup.py"),
    command,
    dbPath,
    path.resolve(backupDir),
    ...process.argv.slice(3),
  ],
  { stdio: "inherit" },
);
if (r.error) throw new Error("Could not run backup helper.");
process.exit(r.status ?? 1);
