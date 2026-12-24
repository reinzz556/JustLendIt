import type { Metadata } from "next";
import LegalLayout from "@/components/LegalLayout";
import { OWNER_EMAIL } from "@/config/site";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Just Lend It",
  description:
    "Informasi mengenai pengumpulan, penggunaan, penyimpanan, dan perlindungan data pribadi pengguna Just Lend It.",
};

const TOC = [
  { id: "informasi-dikumpulkan", label: "Informasi yang dikumpulkan" },
  { id: "tujuan-penggunaan", label: "Tujuan penggunaan data" },
  { id: "informasi-lokasi", label: "Informasi lokasi" },
  { id: "penyimpanan-keamanan", label: "Penyimpanan dan keamanan data" },
  { id: "berbagi-informasi", label: "Berbagi informasi" },
  { id: "cookie", label: "Cookie dan teknologi serupa" },
  { id: "hak-pengguna", label: "Hak pengguna atas data" },
  { id: "retensi-data", label: "Retensi data" },
  { id: "perubahan-kebijakan", label: "Perubahan kebijakan" },
];

export default function PrivacyPage() {
  return (
    <LegalLayout
      eyebrow="Legal · Kebijakan Privasi"
      title="Kebijakan Privasi"
      intro="Kebijakan ini menjelaskan data apa yang benar-benar dikumpulkan Just Lend It, bagaimana data dipakai dan disimpan, serta hak pengguna atas data pribadinya."
      toc={TOC}
    >
      <section id="informasi-dikumpulkan" className="legal-section">
        <h2>1. Informasi yang Dikumpulkan</h2>
        <p>
          Just Lend It mengumpulkan data yang diperlukan untuk menjalankan
          layanan peminjaman barang berbasis komunitas. Data yang dikumpulkan
          sesuai fitur yang tersedia saat ini adalah:
        </p>
        <h3>Akun dan autentikasi</h3>
        <ul>
          <li>Nama lengkap atau nama tampilan, username, dan alamat email.</li>
          <li>
            Kata sandi yang disimpan sebagai hash Argon2id, bukan teks biasa.
          </li>
          <li>
            Status akun, peran akun, waktu verifikasi email, serta waktu dan
            versi Syarat dan Ketentuan yang disetujui.
          </li>
          <li>
            Data verifikasi kode OTP: alamat email, hash kode, tujuan
            (verifikasi email atau atur ulang kata sandi), masa berlaku, jumlah
            percobaan, dan status pemakaian.
          </li>
          <li>
            Data sesi: hash token sesi, waktu kedaluwarsa, dan waktu pembuatan
            sesi.
          </li>
          <li>
            Data pembatasan laju (rate limit): kunci yang dapat memuat email
            dan/atau alamat IP, jenis tindakan, jumlah percobaan, dan rentang
            waktunya.
          </li>
        </ul>
        <h3>Profil</h3>
        <ul>
          <li>
            Nama tampilan, bio singkat (opsional), dan wilayah umum yang ingin
            ditampilkan (opsional).
          </li>
          <li>
            Koordinat lokasi perkiraan (latitude dan longitude) bila kamu
            memberikan izin lokasi di browser, serta radius pencarian default.
          </li>
          <li>
            Alamat rinci bersifat privat yang kamu isi sendiri untuk konfirmasi
            lokasi: nama jalan dan nomor rumah, kelurahan/desa, kecamatan,
            kota/kabupaten, provinsi, dan kode pos.
          </li>
          <li>Preferensi menampilkan aktivitas aman di profil.</li>
          <li>
            Skor kepercayaan komunitas, jumlah sampel penilaian, poin Peminjam
            Handal, dan poin Peminjamkan Handal.
          </li>
        </ul>
        <h3>Barang dan foto</h3>
        <ul>
          <li>
            Nama barang, kategori, deskripsi, kondisi, aturan peminjaman, status
            ketersediaan, durasi minimum dan maksimum, radius berbagi, serta
            koordinat yang disalin dari lokasi perkiraan profil saat barang
            dibuat.
          </li>
          <li>
            Foto barang yang kamu unggah (JPEG, PNG, atau WebP, maksimal 4 foto
            per barang dan 5 MB per foto). Foto diubah otomatis menjadi WebP dan
            disimpan di penyimpanan lokal server aplikasi.
          </li>
        </ul>
        <h3>Quest, tawaran, dan transaksi</h3>
        <ul>
          <li>
            Data Quest: judul, nama barang, kategori, deskripsi, alasan
            meminjam, tanggal mulai, tanggal target pengembalian, radius
            pencarian, koordinat dari profil, status, masa berlaku, dan waktu
            pembuatan.
          </li>
          <li>
            Data tawaran: barang yang ditawarkan, pemilik barang, status
            tawaran, alasan penolakan, usulan titik kumpul (tempat, catatan,
            koordinat bila dilampirkan, pihak pengusul), status persetujuan
            titik kumpul, dan waktu tawaran.
          </li>
          <li>
            Data chat: pengirim, jenis pesan, isi pesan teks, berkas lampiran
            (pesan suara, gambar, video, dokumen) beserta nama, tipe, ukuran,
            durasi, dan waktu kirim. Data chat hanya dapat diakses peminta dan
            pemilik barang yang terlibat.
          </li>
          <li>
            Data transaksi: peminjam, pemilik barang, tanggal pinjam, perkiraan
            tanggal kembali, tanggal kembali sebenarnya, status, dan peristiwa
            transaksi (konfirmasi serah terima, pengajuan pengembalian,
            konfirmasi pengembalian, permasalahan) beserta waktu dan pelakunya.
            Data transaksi juga menyimpan koordinat dan waktu lokasi terakhir
            yang dibagikan peminjam melalui halaman transaksi.
          </li>
          <li>
            Catatan permasalahan: pihak yang membuka, alasan, deskripsi, status,
            keputusan pengelola (lanjut, paksa kembali, atau batal), alasan
            keputusan, admin yang memutuskan, dan waktu penyelesaian.
          </li>
          <li>
            Catatan poin kepercayaan (jenis poin, jumlah, alasan) dan data
            transaksi terkait.
          </li>
        </ul>
        <h3>Notifikasi, laporan, dan moderasi</h3>
        <ul>
          <li>
            Notifikasi dalam aplikasi: judul, pesan, jenis, tautan, waktu
            dibuat, dan waktu dibaca.
          </li>
          <li>
            Laporan: pelapor, jenis dan ID target, alasan, deskripsi, status,
            dan waktu laporan. Laporan hanya dapat diakses pengguna yang
            bersangkutan dan pengelola.
          </li>
          <li>
            Daftar blokir: pengguna yang memblokir, pengguna yang diblokir,
            alasan opsional, dan waktu.
          </li>
          <li>
            Data audit admin: admin, tindakan, alasan, target, dan perubahan
            yang dicatat.
          </li>
          <li>
            Penanda risiko internal: jenis penanda, tingkat, alasan, transaksi
            sumber, dan status aktif. Data ini tidak ditampilkan di profil
            publik.
          </li>
        </ul>
        <h3>Data teknis</h3>
        <p>
          Alamat IP dan alamat email dapat diproses untuk membatasi percobaan
          masuk, pendaftaran, permintaan kode, dan verifikasi. Server juga dapat
          menyimpan log teknis operasional yang diperlukan untuk keamanan dan
          pemeliharaan. Aplikasi tidak memiliki sistem pelacakan aktivitas
          pengguna lintas situs dan tidak mengumpulkan data pembayaran karena
          layanan tidak memproses pembayaran.
        </p>
        <p>
          Platform belum memiliki fitur unggah foto profil, verifikasi identitas
          atau alamat, panggilan suara atau video, ulasan publik, atau analitik
          pihak ketiga. Data untuk fitur yang belum tersedia tersebut tidak
          dikumpulkan.
        </p>
      </section>

      <section id="tujuan-penggunaan" className="legal-section">
        <h2>2. Tujuan Penggunaan Data</h2>
        <p>Data pengguna digunakan untuk:</p>
        <ul>
          <li>
            Menyediakan layanan peminjaman barang, termasuk menampilkan barang
            dan Quest kepada pengguna di sekitar.
          </li>
          <li>
            Mengelola akun, verifikasi email, autentikasi, sesi masuk, dan atur
            ulang kata sandi.
          </li>
          <li>
            Menghitung jarak perkiraan antara pengguna, Quest, dan barang untuk
            pencarian berdasarkan radius.
          </li>
          <li>
            Memfasilitasi tawaran, transaksi, konfirmasi serah terima,
            pengembalian, dan penyelesaian transaksi.
          </li>
          <li>
            Mengelola reputasi komunitas, poin Peminjam Handal, poin Peminjamkan
            Handal, dan skor kepercayaan.
          </li>
          <li>
            Mencegah penyalahgunaan, penipuan, spam, dan aktivitas mencurigakan
            melalui pembatasan laju dan penanda risiko internal.
          </li>
          <li>
            Menangani laporan, permasalahan, moderasi, dan penyediaan dukungan
            pengguna.
          </li>
          <li>
            Memenuhi kewajiban hukum, menegakkan ketentuan layanan, serta
            melindungi hak dan keamanan pengguna dan pengelola.
          </li>
        </ul>
        <p>
          Data tidak dijual atau disewakan kepada pihak lain. Data juga tidak
          digunakan untuk iklan bertarget atau pembuatan profil untuk
          kepentingan komersial di luar layanan ini.
        </p>
      </section>

      <section id="informasi-lokasi" className="legal-section">
        <h2>3. Informasi Lokasi</h2>
        <p>
          Just Lend It mengandalkan kedekatan lokasi untuk mencocokkan peminjam
          dan pemilik barang. Lokasi perkiraan digunakan untuk menghitung jarak
          antara Quest dan barang serta untuk menampilkan Quest sesuai radius
          yang dipilih.
        </p>
        <ul>
          <li>
            Browser hanya mengakses lokasi perangkat setelah kamu menekan tombol
            izin lokasi dan menyetujui permintaan izin dari browser. Aplikasi
            tidak mengambil lokasi di latar belakang.
          </li>
          <li>
            Kamu dapat menolak izin lokasi dan tetap mengisi{" "}
            <strong>wilayah yang ditampilkan</strong> secara manual di profil.
            Tanpa koordinat perkiraan, fitur Quest dan penawaran barang yang
            membutuhkan perhitungan jarak belum dapat digunakan.
          </li>
          <li>
            Koordinat yang disimpan adalah perkiraan dari browser, bukan
            verifikasi alamat atau lokasi persetujuan. Kamu dapat melihat
            kembali koordinat dan alamat rinci yang tersimpan di dashboard,
            mengoreksinya, atau menghapusnya melalui tombol{" "}
            <strong>Hapus lokasi privat</strong> di halaman profil maupun
            dashboard.
          </li>
          <li>
            Alamat rinci (nama jalan dan nomor rumah, kelurahan/desa, kecamatan,
            kota/kabupaten, provinsi, kode pos) hanya dapat dilihat oleh pemilik
            akun yang bersangkutan dan pengelola yang memiliki akses ke
            database. Alamat rinci tidak ditampilkan di profil publik atau
            dikirim ke pengguna lain; profil publik hanya menampilkan kolom
            wilayah yang ditampilkan yang kamu isi sendiri.
          </li>
          <li>
            Koordinat privat tidak dikirim ke pengguna lain dan tidak
            ditampilkan di profil publik. Pengguna lain hanya melihat perkiraan
            jarak yang dibulatkan hingga 0,1 kilometer.
          </li>
          <li>
            Saat kamu membuat barang atau Quest, koordinat dari profil disalin
            ke data barang atau Quest tersebut agar pencarian radius berfungsi.
            Menghapus lokasi privat di profil tidak menghapus koordinat yang
            sudah tersalin pada barang atau Quest yang masih ada di database;
            data tersebut tetap tersimpan selama barang atau Quest masih ada.
          </li>
          <li>
            Selama barang dipinjam atau dalam permasalahan, peminjam dapat
            membagikan lokasi terakhir melalui tombol di halaman transaksi.
            Browser hanya mengambil lokasi setelah tombol ditekan dan izin
            browser diberikan. Koordinat dan waktu pembagian hanya dapat dilihat
            pengelola melalui panel moderasi dan tidak ditampilkan ke pengguna
            lain.
          </li>
          <li>
            Koordinat disimpan di database aplikasi pada server. Akses teknis ke
            database terbatas pada pengelola yang menjalankan server, dan tidak
            ditampilkan di halaman publik.
          </li>
        </ul>
      </section>

      <section id="penyimpanan-keamanan" className="legal-section">
        <h2>4. Penyimpanan dan Keamanan Data</h2>
        <ul>
          <li>
            Data aplikasi disimpan dalam database SQLite pada server aplikasi.
            Foto barang disimpan sebagai file di penyimpanan lokal server dan
            hanya dapat diakses melalui rute yang memerlukan login.
          </li>
          <li>
            Kata sandi di-hash dengan Argon2id. Token sesi dan kode OTP disimpan
            dalam bentuk hash HMAC-SHA256, bukan nilai aslinya.
          </li>
          <li>
            Sesi masuk memakai cookie HTTP-only, SameSite=Lax, dan Secure pada
            lingkungan produksi. Kode OTP memiliki masa berlaku, batas
            percobaan, dan hanya dapat dipakai sekali.
          </li>
          <li>
            Aplikasi menerapkan pembatasan laju, pemeriksaan kepemilikan dan
            peran di sisi server, validasi unggahan gambar dengan pengodean
            ulang ke WebP, serta header keamanan browser.
          </li>
          <li>
            Pengelola menjalankan pencadangan berkala pada penyimpanan lokal
            server untuk pemulihan. Jumlah dan masa simpan cadangan mengikuti
            konfigurasi operasional pengelola (bawaan: 28 snapshot basis data
            terbaru, 7 arsip penyimpanan terbaru, dan 4 snapshot mingguan).
          </li>
          <li>
            Kami tidak menjamin keamanan mutlak. Belum ada audit keamanan
            eksternal atau uji penetrasi, dan basis data maupun cadangan tidak
            dienkripsi secara menyeluruh di tingkat penyimpanan. Perlindungan
            mengandalkan kontrol akses server dan aplikasi.
          </li>
        </ul>
      </section>

      <section id="berbagi-informasi" className="legal-section">
        <h2>5. Berbagi Informasi</h2>
        <p>Data dapat dibagikan dalam keadaan berikut:</p>
        <h3>Kepada pengguna lain di aplikasi</h3>
        <ul>
          <li>
            Username, nama tampilan, bio, wilayah umum yang kamu isi, skor
            kepercayaan bila sudah ada sampel penilaian, serta jumlah barang
            aktif dan transaksi selesai.
          </li>
          <li>
            Data barang dan Quest yang kamu publikasikan, termasuk foto barang,
            kategori, deskripsi, kondisi, aturan, dan perkiraan jarak.
          </li>
          <li>
            Data yang diperlukan untuk menjalankan transaksi, seperti identitas
            peminjam dan pemilik, barang, tanggal, status, dan peristiwa
            transaksi.
          </li>
          <li>
            Alamat email dan koordinat persis tidak ditampilkan kepada pengguna
            lain.
          </li>
        </ul>
        <h3>Kepada penyedia layanan teknis</h3>
        <ul>
          <li>
            Penyedia layanan email/SMTP yang dipakai untuk mengirim kode OTP
            menerima alamat email dan isi email kode OTP. Email transaksi lain
            belum dikirim melalui email; notifikasi aktivitas saat ini hanya
            tersimpan di aplikasi.
          </li>
          <li>
            Penyedia infrastruktur server, jaringan, dan hosting tempat
            aplikasi, database, foto, serta cadangan disimpan.
          </li>
        </ul>
        <h3>Karena kewajiban hukum</h3>
        <p>
          Data dapat diungkapkan kepada otoritas yang berwenang atau pihak lain
          jika diwajibkan oleh hukum, perintah yang sah, atau diperlukan untuk
          melindungi hak, keamanan, dan mencegah penyalahgunaan. Laporan,
          permasalahan, dan data audit admin dapat diakses oleh pengelola yang
          berwenang untuk keperluan moderasi.
        </p>
      </section>

      <section id="cookie" className="legal-section">
        <h2>6. Cookie dan Teknologi Serupa</h2>
        <p>
          Aplikasi hanya menggunakan satu cookie yang diperlukan untuk
          autentikasi:
        </p>
        <ul>
          <li>
            <strong>jli_session</strong> — cookie HTTP-only, SameSite=Lax, dan
            Secure pada produksi. Berisi token sesi masuk yang berlaku 1 hari,
            atau 30 hari bila kamu memilih &quot;Ingat saya&quot;. Cookie ini
            diperlukan agar kamu tetap masuk dan dapat memakai fitur akun.
            Cookie dihapus saat kamu keluar atau saat masa berlakunya habis.
          </li>
        </ul>
        <p>
          Aplikasi tidak menggunakan cookie analitik, cookie iklan, atau cookie
          pelacakan pihak ketiga, dan tidak menyimpan identitas sesi di
          localStorage atau sessionStorage. Kamu dapat menghapus atau memblokir
          cookie melalui pengaturan browser. Jika cookie sesi diblokir atau
          dihapus, kamu tidak dapat tetap masuk ke akun.
        </p>
      </section>

      <section id="hak-pengguna" className="legal-section">
        <h2>7. Hak Pengguna atas Data</h2>
        <p>
          Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data
          Pribadi dan peraturan terkait, kamu berhak:
        </p>
        <ul>
          <li>
            Meminta akses dan informasi mengenai data pribadi yang disimpan dan
            cara pemrosesannya.
          </li>
          <li>
            Meminta koreksi data pribadi yang tidak akurat atau tidak lengkap.
            Sebagian data seperti nama, bio, username, dan wilayah dapat
            diperbarui langsung melalui halaman profil.
          </li>
          <li>
            Meminta penghapusan data pribadi sesuai ketentuan hukum, termasuk
            menghapus lokasi privat melalui halaman profil.
          </li>
          <li>
            Menarik persetujuan pemrosesan data yang berdasarkan persetujuan,
            seperti izin lokasi, tanpa memengaruhi keabsahan pemrosesan
            sebelumnya.
          </li>
          <li>
            Mengajukan keberatan atau pembatasan pemrosesan data pribadi sesuai
            ketentuan yang berlaku.
          </li>
          <li>
            Mengajukan pertanyaan atau keluhan terkait pemrosesan data pribadi.
          </li>
        </ul>
        <p>
          <strong>Mekanisme kontak:</strong> permintaan privasi dapat
          disampaikan melalui email resmi pengelola di{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>. Pengelola dapat
          meminta verifikasi identitas yang wajar untuk melindungi akun sebelum
          memproses permintaan, dan akan menanggapi sesuai ketentuan hukum yang
          berlaku.
        </p>
      </section>

      <section id="retensi-data" className="legal-section">
        <h2>8. Retensi Data</h2>
        <ul>
          <li>Data akun dan profil disimpan selama akun aktif.</li>
          <li>
            Sesi dihapus saat kamu keluar atau saat masa berlakunya berakhir.
          </li>
          <li>
            Catatan kode OTP yang sudah dipakai atau kedaluwarsa tetap dapat
            tersimpan untuk pencegahan penyalahgunaan.
          </li>
          <li>
            Data pembatasan laju disimpan dan diperbarui selama diperlukan untuk
            membatasi percobaan yang tidak wajar.
          </li>
          <li>
            Riwayat transaksi, peristiwa transaksi, permasalahan, laporan,
            catatan reputasi, dan log audit admin disimpan untuk menjaga
            integritas transaksi, penyelesaian permasalahan, moderasi, dan
            pemenuhan kewajiban hukum. Saat ini belum ada jadwal penghapusan
            otomatis untuk riwayat tersebut.
          </li>
          <li>
            Permintaan penghapusan data akan ditindaklanjuti dengan menghapus
            atau menganonimkan data sesuai ketentuan, kecuali data yang wajib
            disimpan untuk kewajiban hukum, penyelesaian permasalahan, atau
            keamanan.
          </li>
          <li>
            Data dalam cadangan mengikuti siklus rotasi cadangan. Penghapusan di
            database utama tidak langsung menghapus salinan pada cadangan yang
            masih berlaku, dan salinan tersebut akan terganti sesuai siklus
            cadangan.
          </li>
        </ul>
      </section>

      <section id="perubahan-kebijakan" className="legal-section">
        <h2>9. Perubahan Kebijakan</h2>
        <p>
          Kebijakan Privasi ini dapat diperbarui seiring perubahan fitur,
          praktik pengelolaan data, atau ketentuan hukum. Versi terbaru dan
          tanggal pembaruan terakhir selalu tercantum di halaman ini. Perubahan
          material akan diinformasikan kepada pengguna melalui halaman ini
          dan/atau fitur notifikasi dalam aplikasi.
        </p>
        <p>
          Dengan tetap memakai layanan setelah kebijakan yang diperbarui
          berlaku, kamu dianggap telah membaca dan menyetujui kebijakan tersebut
          sejauh diizinkan hukum. Jika tidak setuju, kamu dapat berhenti memakai
          layanan dan mengajukan permintaan terkait data pribadimu.
        </p>
      </section>
    </LegalLayout>
  );
}
