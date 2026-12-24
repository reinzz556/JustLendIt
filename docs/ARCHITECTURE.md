# Arsitektur

- Halaman dan route handler Next.js App Router berada di `src/app`.
- Modul domain berada di `src/lib`: klien Prisma, auth, email SMTP, perhitungan lokasi, dan penyimpanan gambar lokal tervalidasi.
- SQLite dikelola oleh Prisma. Dengan `DATABASE_URL=file:./data/justlendit.db`, Prisma menyelesaikan file relatif terhadap `prisma/schema.prisma`, yaitu di `prisma/data/justlendit.db`.
- Gambar lokal didekode dan dienkode ulang menjadi WebP dengan Sharp, lalu disimpan di `storage/items` atau `storage/profiles`. Gambar barang disajikan lewat rute terautentikasi.
- Satu aplikasi PM2 melayani Next.js di `0.0.0.0:5066`; worker PM2 terpisah menjalankan cadangan yang aman untuk SQLite.
- Koordinat lokasi tetap di server. Respons Quest hanya mengembalikan perkiraan jarak yang dibulatkan.
