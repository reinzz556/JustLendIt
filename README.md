# Just Lend It

**Pinjam dari Tetangga. Berbagi dengan Bebas.** Komunitas pinjam-meminjam lingkungan yang dibangun dengan Next.js, TypeScript, Prisma, dan SQLite lokal.

## Implementasi saat ini

- Registrasi email/kata sandi, verifikasi OTP lewat email, masuk/keluar, atur ulang kata sandi, sesi berbasis server, dan pembatasan laju berbasis SQLite.
- Profil yang dapat diedit dan kontrol privasi, lokasi dengan persetujuan browser, preferensi radius, profil publik, dan koordinat privat.
- Pembuatan/daftar/arsip/ketersediaan barang, unggahan raster tervalidasi yang dienkode ulang ke WebP, dan riwayat barang.
- Pembuatan/penemuan Quest berdasarkan radius Haversine, klaim atomik bersyarat, pencocokan barang oleh peminjam, penerimaan/penolakan oleh pemilik, konfirmasi serah terima oleh kedua pihak, permintaan/konfirmasi pengembalian, permasalahan, riwayat kejadian, notifikasi internal, dan tampilan moderasi admin dasar dengan catatan audit.
- Buku besar terpisah untuk Peminjam Handal dan Peminjamkan Handal. Skor kepercayaan dan penanda keterlambatan internal yang terbatas dijelaskan di [docs/TRUST-SYSTEM.md](docs/TRUST-SYSTEM.md).
- Endpoint `/api/health` privat, header keamanan respons, cadangan lokal, dan konfigurasi PM2 untuk aplikasi serta worker cadangan.

Belum lengkap: tes otomatis end-to-end/integrasi dan balapan; bootstrap admin dan layar moderasi pengguna/barang/Quest yang lengkap; UI lapor/blokir; alur ulasan; kebijakan permasalahan terverifikasi serta banding/koreksi risiko; pesan pribadi dan lokasi serah terima yang disepakati; notifikasi email keluar selain OTP; verifikasi deployment di VPS/domain; verifikasi cadangan luar server dan pemulihan. Halaman landing tidak memuat statistik buatan. Dashboard kini membaca data akun yang masuk dari SQLite.

## Pengembangan lokal

Membutuhkan Node.js 20+, npm, Python 3, dan sistem berkas lokal yang dapat ditulis.

```bash
npm ci
cp .env.example .env
mkdir -p prisma/data storage/items storage/profiles storage/transactions logs
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Pengembangan lokal boleh memakai port pengembangan bawaan Next. Produksi wajib memakai port **5066** dan `npm run start:prod` atau ekosistem PM2 yang disediakan. Jangan jalankan listener kedua jika 5066 sudah dipakai.

## Lingkungan

Setel `AUTH_SECRET` acak minimal 32 karakter dan isi kata sandi SMTP secara privat. Jangan commit `.env`.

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

Kotak surat yang didokumentasikan memakai SSL/TLS implisit pada port 465. Google Maps bersifat opsional dan tidak diperlukan untuk menjalankan aplikasi. Prisma menyelesaikan `file:./data/justlendit.db` relatif terhadap `prisma/schema.prisma`, jadi file sebenarnya ada di `prisma/data/justlendit.db`. Pertahankan jalur tersebut agar tetap persisten.

## Database dan migrasi

Migrasi ada di `prisma/migrations`. Periksa dengan `npx prisma migrate status`; terapkan migrasi yang ada dengan `npx prisma migrate deploy`. Jangan jalankan `migrate reset` pada database yang berisi data pengguna. Migrasi lokal saat ini: skema auth/OTP/sesi, skema inti/privasi produk, dan idempotensi kejadian transaksi.

## Bootstrap admin

Admin pertama adalah `official@ryuu-dev.my.id`. Buat/angkat admin hanya lewat perintah eksplisit dengan kata sandi sementara yang privat:

Jalankan `npm run admin:bootstrap` di terminal privat; perintah ini meminta kata sandi tanpa menampilkannya. Kata sandi minimal 16 karakter. Skrip menolak bootstrap ulang untuk admin yang sudah aktif. Jangan menaruh kata sandi di sumber, riwayat shell, atau README.

## Pengujian dan build

```bash
npm test
npx tsc --noEmit
npx prisma migrate status
npm run build
npm audit --omit=dev
```

Tes otomatis saat ini hanya mencakup primitif OTP dan jarak Haversine. Pemeriksaan rute tanpa autentikasi mengembalikan 401 untuk API data pengguna dan 403 untuk API admin. Tes belum mencakup skenario auth, balapan klaim, transaksi, admin, atau browser-ke-kotak masuk yang tercantum. Pengiriman SMTP langsung diterima oleh server email; penempatan di kotak masuk bergantung pada SPF/DKIM/DMARC dan reputasi penyedia. `npm audit` masih melaporkan peringatan tinggi pada dependensi transitif CLI Prisma 6; perbaikan otomatis memerlukan peningkatan major Prisma dan tidak dipaksakan.

## Penyimpanan dan cadangan

Unggahan dibatasi pada tanda tangan JPEG/PNG/WebP, 5 MB per berkas, empat foto per barang, nama acak, enkode ulang WebP, dan penyimpanan di luar `public/`. Pertahankan `storage/` agar persisten.

Worker cadangan dikonfigurasi untuk cadangan online SQLite setiap enam jam, arsip penyimpanan harian, dan rotasi lokal di `/var/backups/just-lend-it` (28 snapshot DB, 7 arsip penyimpanan, 4 salinan mingguan). Konfigurasikan direktori itu pada penyimpanan persisten dengan izin terbatas. Cadangan lokal bukan perlindungan luar server.

```bash
npm run backup
npm run backup:verify
npm run backup:restore -- --confirm --target /new/path/db.sqlite3 --storage-target /new/path/storage
```

Pemulihan memerlukan konfirmasi eksplisit dan target baru; perintah ini menolak menimpa target yang sudah ada. Pemulihan lokal ke lingkungan staging sudah diperiksa integritasnya. Pemulihan produksi/luar server belum diverifikasi. Lihat [docs/BACKUP.md](docs/BACKUP.md).

## Deployment produksi

Target produksi adalah `https://justlendit.ryuu-dev.my.id`, Ubuntu 24.04, PM2, dan port `5066`. Aplikasi mengikat ke `0.0.0.0:5066`. `ecosystem.config.cjs` mendefinisikan `just-lend-it` dan `just-lend-it-backups`.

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

Jangan mengubah Nginx induk, SSL, DNS, atau reverse proxy. Periksa kepemilikan port sebelum mulai. Deployment ini dimulai dengan PM2 pada 2026-12-23. Endpoint kesehatan lokal dan domain HTTPS mengembalikan status sehat, dan aplikasi mendengarkan di `0.0.0.0:5066`. Infrastruktur induk tidak diubah. Ini tidak memverifikasi setiap alur produk atau pemulihan setelah reboot; cakupan integrasi penuh serta fitur moderasi/risiko masih belum lengkap. Ikuti [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/SECURITY.md](docs/SECURITY.md), [docs/TRANSACTION-FLOW.md](docs/TRANSACTION-FLOW.md), dan [docs/TRUST-SYSTEM.md](docs/TRUST-SYSTEM.md).
