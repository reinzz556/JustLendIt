import datetime
import os
import shutil
import sqlite3
import sys
import tarfile

cmd, db_path, backup_dir = sys.argv[1:4]
os.makedirs(backup_dir, mode=0o700, exist_ok=True)


def stamp_now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")


def list_files(prefix):
    return sorted(
        (os.path.join(backup_dir, name) for name in os.listdir(backup_dir) if name.startswith(prefix)),
        key=os.path.getmtime,
        reverse=True,
    )


def rotate(files, keep):
    for path in files[keep:]:
        os.unlink(path)


if cmd in ("create", "db"):
    if not os.path.isfile(db_path):
        raise SystemExit("Database file is missing.")

    stamp = stamp_now()
    db_out = os.path.join(backup_dir, f"database-{stamp}.sqlite3")
    source = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    target = sqlite3.connect(db_out)
    source.backup(target)
    target.close()
    source.close()
    os.chmod(db_out, 0o600)
    rotate(list_files("database-"), 28)

if cmd in ("create", "storage"):
    stamp = stamp_now()
    storage = os.path.abspath("storage")
    tar_out = os.path.join(backup_dir, f"storage-{stamp}.tar.gz")
    with tarfile.open(tar_out, "w:gz") as archive:
        if os.path.isdir(storage):
            archive.add(storage, arcname="storage")
    os.chmod(tar_out, 0o600)
    rotate(list_files("storage-"), 7)

if cmd in ("create", "db", "storage"):
    print("Database and storage backups created.")

elif cmd == "weekly":
    dbs = list_files("database-")
    stores = list_files("storage-")
    if not dbs or not stores:
        raise SystemExit("Daily backups must exist before the weekly snapshot.")

    week = datetime.datetime.now(datetime.timezone.utc).strftime("%G-W%V")
    weekly = os.path.join(backup_dir, "weekly")
    os.makedirs(weekly, mode=0o700, exist_ok=True)
    shutil.copy2(dbs[0], os.path.join(weekly, f"database-{week}.sqlite3"))
    shutil.copy2(stores[0], os.path.join(weekly, f"storage-{week}.tar.gz"))

    for prefix in ("database-", "storage-"):
        files = sorted(
            (os.path.join(weekly, name) for name in os.listdir(weekly) if name.startswith(prefix)),
            reverse=True,
        )
        for path in files[4:]:
            os.unlink(path)
    print("Weekly snapshots updated.")

elif cmd == "verify":
    dbs = list_files("database-")
    stores = list_files("storage-")
    if not dbs or not stores:
        raise SystemExit("A database or storage backup is missing.")

    con = sqlite3.connect(f"file:{dbs[0]}?mode=ro", uri=True)
    result = con.execute("PRAGMA integrity_check").fetchone()[0]
    con.close()
    if result != "ok":
        raise SystemExit("Database backup integrity check failed.")

    with tarfile.open(stores[0], "r:gz") as archive:
        if any(member.name.startswith("/") or ".." in member.name.split("/") for member in archive.getmembers()):
            raise SystemExit("Unsafe path in storage archive.")
    print("Latest database integrity and storage archive checks passed.")

elif cmd == "restore":
    if "--confirm" not in sys.argv[4:]:
        raise SystemExit("Restore requires --confirm and --target <path>.")
    if "--target" not in sys.argv[4:]:
        raise SystemExit("Restore requires --confirm and --target <new-path>.")

    target = sys.argv[sys.argv.index("--target") + 1]
    if os.path.exists(target):
        raise SystemExit("Restore target already exists; refusing to overwrite it.")

    dbs = list_files("database-")
    if not dbs:
        raise SystemExit("No database backup found.")
    os.makedirs(os.path.dirname(os.path.abspath(target)), exist_ok=True)
    src = sqlite3.connect(f"file:{dbs[0]}?mode=ro", uri=True)
    dst = sqlite3.connect(target)
    src.backup(dst)
    dst.close()
    src.close()
    os.chmod(target, 0o600)

    if "--storage-target" not in sys.argv[4:]:
        raise SystemExit("Database restored. To restore storage too, provide --storage-target <new-empty-directory>.")
    storage_target = sys.argv[sys.argv.index("--storage-target") + 1]
    if os.path.exists(storage_target):
        raise SystemExit("Storage restore target already exists; refusing to overwrite it.")

    stores = list_files("storage-")
    if not stores:
        raise SystemExit("No storage backup found.")
    os.makedirs(storage_target, mode=0o700, exist_ok=False)
    with tarfile.open(stores[0], "r:gz") as archive:
        archive.extractall(storage_target, filter="data")
    print("Database and storage restored to new target paths.")

else:
    print("Commands: db | storage | create | verify | restore --confirm --target <new-db> --storage-target <new-dir>")
