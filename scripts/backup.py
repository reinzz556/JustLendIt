import os,sys,sqlite3,tarfile,datetime,shutil
cmd,db_path,backup_dir=sys.argv[1:4]
os.makedirs(backup_dir,mode=0o700,exist_ok=True)
if cmd in ('create','db'):
    if not os.path.isfile(db_path): raise SystemExit('Database file is missing.')
    stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    db_out=os.path.join(backup_dir,f'database-{stamp}.sqlite3')
    source=sqlite3.connect(f'file:{db_path}?mode=ro',uri=True); target=sqlite3.connect(db_out)
    source.backup(target); target.close(); source.close(); os.chmod(db_out,0o600)
    dbs=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('database-')),key=os.path.getmtime,reverse=True)
    for f in dbs[28:]: os.unlink(f)
if cmd in ('create','storage'):
    stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    storage=os.path.abspath('storage'); tar_out=os.path.join(backup_dir,f'storage-{stamp}.tar.gz')
    with tarfile.open(tar_out,'w:gz') as archive:
        if os.path.isdir(storage): archive.add(storage,arcname='storage')
    os.chmod(tar_out,0o600)
    stores=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('storage-')),key=os.path.getmtime,reverse=True)
    for f in stores[7:]: os.unlink(f)
if cmd in ('create','db','storage'):
    print('Database and storage backups created.')
elif cmd=='weekly':
    dbs=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('database-')),key=os.path.getmtime,reverse=True)
    stores=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('storage-')),key=os.path.getmtime,reverse=True)
    if not dbs or not stores: raise SystemExit('Daily backups must exist before the weekly snapshot.')
    week=datetime.datetime.now(datetime.timezone.utc).strftime('%G-W%V')
    weekly=os.path.join(backup_dir,'weekly');os.makedirs(weekly,mode=0o700,exist_ok=True)
    shutil.copy2(dbs[0],os.path.join(weekly,f'database-{week}.sqlite3'))
    shutil.copy2(stores[0],os.path.join(weekly,f'storage-{week}.tar.gz'))
    for prefix in ('database-','storage-'):
        files=sorted((os.path.join(weekly,x) for x in os.listdir(weekly) if x.startswith(prefix)),reverse=True)
        for f in files[4:]: os.unlink(f)
    print('Weekly snapshots updated.')
elif cmd=='verify':
    dbs=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('database-')),key=os.path.getmtime,reverse=True)
    stores=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('storage-')),key=os.path.getmtime,reverse=True)
    if not dbs or not stores: raise SystemExit('A database or storage backup is missing.')
    con=sqlite3.connect(f'file:{dbs[0]}?mode=ro',uri=True); result=con.execute('PRAGMA integrity_check').fetchone()[0];con.close()
    if result!='ok': raise SystemExit('Database backup integrity check failed.')
    with tarfile.open(stores[0],'r:gz') as archive:
        if any(m.name.startswith('/') or '..' in m.name.split('/') for m in archive.getmembers()): raise SystemExit('Unsafe path in storage archive.')
    print('Latest database integrity and storage archive checks passed.')
elif cmd=='restore':
    if '--confirm' not in sys.argv[4:]: raise SystemExit('Restore requires --confirm and --target <path>.')
    if '--target' not in sys.argv[4:]: raise SystemExit('Restore requires --confirm and --target <new-path>.')
    target=sys.argv[sys.argv.index('--target')+1]
    if os.path.exists(target): raise SystemExit('Restore target already exists; refusing to overwrite it.')
    dbs=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('database-')),key=os.path.getmtime,reverse=True)
    if not dbs: raise SystemExit('No database backup found.')
    os.makedirs(os.path.dirname(os.path.abspath(target)),exist_ok=True)
    src=sqlite3.connect(f'file:{dbs[0]}?mode=ro',uri=True);dst=sqlite3.connect(target);src.backup(dst);dst.close();src.close();os.chmod(target,0o600)
    if '--storage-target' not in sys.argv[4:]: raise SystemExit('Database restored. To restore storage too, provide --storage-target <new-empty-directory>.')
    storage_target=sys.argv[sys.argv.index('--storage-target')+1]
    if os.path.exists(storage_target): raise SystemExit('Storage restore target already exists; refusing to overwrite it.')
    stores=sorted((os.path.join(backup_dir,x) for x in os.listdir(backup_dir) if x.startswith('storage-')),key=os.path.getmtime,reverse=True)
    if not stores: raise SystemExit('No storage backup found.')
    os.makedirs(storage_target,mode=0o700,exist_ok=False)
    with tarfile.open(stores[0],'r:gz') as archive: archive.extractall(storage_target,filter='data')
    print('Database and storage restored to new target paths.')
else: print('Commands: db | storage | create | verify | restore --confirm --target <new-db> --storage-target <new-dir>')
