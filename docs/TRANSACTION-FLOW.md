# Alur transaksi

Pemilik Quest membuat Quest berstatus OPEN. Pemilik barang memilih barang AVAILABLE miliknya dan melakukan klaim lewat pembaruan Quest bersyarat di dalam transaksi SQLite; hanya satu klaim yang bisa menang. Pemilik menerima atau menolak. Penerimaan membuat satu transaksi. Setiap pihak mengonfirmasi serah terima; konfirmasi kedua mengubah transaksi menjadi BORROWED. Peminjam mengajukan pengembalian; pemilik barang mengonfirmasi pengembalian sebenarnya dan menyelesaikannya. Salah satu pihak dapat membuka permasalahan sebelum penyelesaian. Kejadian status dicatat dengan pelaku dan cap waktu.

Tidak ada pembayaran atau deposit yang diwajibkan. Lokasi pertemuan dan pesan pribadi belum diimplementasikan. Siklus hidup saat ini belum memiliki cakupan otomatis untuk konkurensi/integrasi.
