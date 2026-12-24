# Deployment (kontainer Ubuntu 24.04)

Repositori ini tidak mengubah pengaturan Nginx induk, SSL, DNS, atau proxy. Aplikasi hanya mendengarkan di `0.0.0.0:5066`. Pastikan port 5066 bebas sebelum memulai; jangan menghentikan proses lain untuk membebaskannya.

1. Setel `.env` produksi secara privat dengan nilai di `.env.example`; gunakan AUTH_SECRET acak. Pertahankan `DATABASE_URL=file:./data/justlendit.db` (jalur SQLite diselesaikan di bawah `prisma/`).
2. Pastikan `prisma/data`, `storage`, `logs`, dan `/var/backups/just-lend-it` persisten dan dapat ditulis oleh pengguna aplikasi. Direktori cadangan sebaiknya berada di luar direktori aplikasi.
3. Sebelum pembaruan, jalankan `npm run backup` dan `npm run backup:verify`.
4. Jalankan `npm ci`, `npx prisma migrate deploy`, dan `npm run build`.
5. Periksa `ss -ltnp | grep ':5066'`; jika terpakai, berhenti dan identifikasi pemiliknya tanpa menghentikannya.
6. Jalankan hanya proses yang dikonfigurasi: `pm2 start ecosystem.config.cjs --only just-lend-it,just-lend-it-backups`; lalu verifikasi `pm2 describe just-lend-it`, `curl -fsS http://127.0.0.1:5066/api/health`, dan `curl -fsSI https://justlendit.ryuu-dev.my.id`.
7. Jalankan `pm2 save` hanya setelah memverifikasi entri yang ditambahkan. Jangan pernah memakai `pm2 delete all` atau mengubah Nginx induk.

Rollback: buat cadangan lagi terlebih dahulu. Kembalikan kode aplikasi ke rilis sebelumnya dan mulai ulang hanya aplikasi Just Lend It. Rollback skema tidak otomatis; pemulihan memerlukan `--confirm` eksplisit dan jalur target baru, lalu peralihan yang dikelola operator. Pada 2026-12-23 aplikasi dan worker cadangan dimulai di PM2, port 5066 diverifikasi, dan endpoint kesehatan lokal serta HTTPS mengembalikan status sehat. Ini memverifikasi keterjangkauan proses/domain, bukan setiap alur produk atau pemulihan setelah reboot.
