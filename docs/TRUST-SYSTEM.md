# Sistem kepercayaan (MVP)

Peminjam Handal terpisah dari Peminjamkan Handal. Transaksi peminjaman yang selesai memberi pemilik barang +10 Peminjamkan Handal. Peminjam menerima +3 saat selesai dan +5 lagi jika dikembalikan tepat waktu. Kunci buku besar yang unik mencegah jenis poin yang sama tercatat dua kali untuk satu pengguna/transaksi. Tidak ada skor yang diberikan sebelum penyelesaian dikonfirmasi pemilik barang.

Skor Kepercayaan Peminjam adalah `60 + 40 × pengembalian tepat waktu yang selesai / pengembalian yang selesai`, dibulatkan ke bilangan bulat 60–100, dengan jumlah sampel ditampilkan. Pengguna baru tidak menampilkan skor terukur sampai ada pengembalian yang selesai. Tiga atau lebih pengembalian terlambat yang tercatat membuat penanda internal WATCH. Penanda bukan temuan kesalahan dan tidak ditampilkan di profil publik. Ulasan, banding penanda, hasil permasalahan terverifikasi, dan UI koreksi reputasi admin masih menjadi pekerjaan mendatang.
