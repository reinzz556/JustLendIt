# Backup and recovery

The PM2 backup worker runs SQLite's online backup API via Python every six hours and archives storage daily. It keeps 28 recent database snapshots, 7 storage archives, and 4 weekly database/storage snapshots in `/var/backups/just-lend-it` by default. Set `JLI_BACKUP_DIR` to an off-app persistent location with restricted permissions. Backups are local to the VPS and do not protect against loss of that VPS.

Manual commands: `npm run backup`, `npm run backup:verify`, and `npm run backup:restore -- --confirm --target /new/path/db.sqlite3 --storage-target /new/path/storage`. Restore refuses existing targets and never overwrites the active database. Verify checks SQLite integrity and archive paths. A local test restored a snapshot to new staging targets and ran `PRAGMA integrity_check`; off-server backup and production recovery remain unverified.
