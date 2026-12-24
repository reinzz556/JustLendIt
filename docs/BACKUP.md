# Cadangan dan pemulihan

Worker cadangan PM2 menjalankan API cadangan online SQLite lewat Python setiap enam jam dan mengarsipkan penyimpanan setiap hari. Worker menyimpan 28 snapshot database terbaru, 7 arsip penyimpanan, dan 4 snapshot database/penyimpanan mingguan di `/var/backups/just-lend-it` secara bawaan. Setel `JLI_BACKUP_DIR` ke lokasi persisten di luar aplikasi dengan izin terbatas. Cadangan bersifat lokal di VPS dan tidak melindungi dari kehilangan VPS tersebut.

Perintah manual: `npm run backup`, `npm run backup:verify`, dan `npm run backup:restore -- --confirm --target /new/path/db.sqlite3 --storage-target /new/path/storage`. Pemulihan menolak target yang sudah ada dan tidak pernah menimpa database aktif. Verifikasi memeriksa integritas SQLite dan jalur arsip. Tes lokal memulihkan snapshot ke target staging baru dan menjalankan `PRAGMA integrity_check`; cadangan luar server dan pemulihan produksi masih belum terverifikasi.
