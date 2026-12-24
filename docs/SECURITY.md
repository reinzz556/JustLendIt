# Catatan keamanan

Sudah diterapkan: hashing kata sandi Argon2id; hash OTP/sesi HMAC; cookie HTTP-only SameSite; kedaluwarsa OTP, status sekali pakai, dan pembatasan laju; pemeriksaan kepemilikan di backend; pemeriksaan status transaksi; klaim Quest atomik; penyajian gambar terautentikasi; unggahan raster dengan pemeriksaan tanda tangan; enkode ulang WebP; header keamanan; pemeriksaan peran admin dan catatan audit.

Keterbatasan yang perlu ditinjau: aplikasi memercayai hop `X-Forwarded-For` terakhir dan karenanya bergantung pada proxy induk yang menimpa/menambahkan header itu dengan benar. Belum ada rangkaian keamanan adversarial otomatis atau tes penetrasi eksternal. Penanda risiko dan aturan reputasi sengaja dibuat sebagai logika MVP terbatas. Bootstrap admin adalah perintah eksplisit dan meminta kata sandi tanpa gema terminal.

Audit dependensi menemukan peringatan tinggi pada dependensi transitif CLI Prisma 6 (`deepmerge-ts` dan `effect`). Perbaikan otomatis yang tersedia memerlukan Prisma 7, migrasi major; tidak ada peningkatan paksa yang diterapkan. PostCSS disematkan ke versi kompatibel yang sudah ditambal. Tinjau ulang toolchain Prisma sebelum menganggap layanan sepenuhnya siap produksi.

Jangan pernah mempublikasikan `.env`, cadangan, kolom lokasi mentah, hash OTP/sesi, atau data laporan privat. Konfigurasikan SPF, DKIM, dan DMARC dengan host email agar autentikasi email andal.
