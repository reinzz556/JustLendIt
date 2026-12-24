import { loadEnvConfig } from "@next/env";
import { spawnSync } from "node:child_process";
import path from "node:path";
loadEnvConfig(process.cwd());
const dir = path.resolve(
    process.env.JLI_BACKUP_DIR || "/var/backups/just-lend-it",
  ),
  db = process.env.DATABASE_URL || "file:./data/justlendit.db",
  source = path.resolve(process.cwd(), "prisma", db.slice(5)),
  py = process.env.PYTHON || "python3";
function run(cmd: string) {
  const r = spawnSync(
    py,
    [path.join(process.cwd(), "scripts/backup.py"), cmd, source, dir],
    { stdio: "ignore" },
  );
  if (r.status !== 0)
    console.error(
      `Backup task '${cmd}' failed (exit ${r.status ?? "unknown"}).`,
    );
  else
    console.log(
      `Backup task '${cmd}' completed at ${new Date().toISOString()}.`,
    );
}
run("db");
run("storage");
run("weekly");
setInterval(() => run("db"), 6 * 60 * 60_000);
setInterval(
  () => {
    run("storage");
    run("weekly");
  },
  24 * 60 * 60_000,
);
