import type { Metadata } from "next";
import LegalLayout from "@/components/LegalLayout";
import { OWNER_EMAIL } from "@/config/site";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan | Just Lend It",
  description:
    "Ketentuan penggunaan layanan Just Lend It untuk komunitas peminjaman barang.",
};

const TOC = [
  { id: "ketentuan-umum", label: "Ketentuan umum" },
  { id: "akun-pengguna", label: "Akun pengguna" },
  { id: "layanan-peminjaman", label: "Layanan peminjaman barang" },
  { id: "hak-kewajiban", label: "Hak dan kewajiban pengguna" },
  { id: "sistem-reputasi", label: "Sistem reputasi" },
  { id: "keamanan-moderasi", label: "Keamanan dan moderasi" },
  { id: "batas-tanggung-jawab", label: "Batas tanggung jawab" },
  { id: "perubahan-ketentuan", label: "Perubahan ketentuan" },
  { id: "hukum-berlaku", label: "Hukum yang berlaku" },
];

export default function TermsPage() {
  return (
    <LegalLayout
      eyebrow="Legal · Syarat dan Ketentuan"
      title="Syarat dan Ketentuan Penggunaan"
      intro="Ketentuan ini menjelaskan cara kerja Just Lend It, hak dan kewajiban pengguna, serta batas peran platform dalam komunitas peminjaman barang."
      toc={TOC}
    >
      <section id="ketentuan-umum" className="legal-section">
        <h2>1. Ketentuan Umum</h2>
        <h3>Definisi</h3>
        <p>
          <strong>Just Lend It</strong> adalah layanan aplikasi web komunitas
          yang diakses melalui <strong>justlendit.ryuu-dev.my.id</strong>{" "}
          (selanjutnya &quot;platform&quot; atau &quot;layanan&quot;).
          <strong> Pengguna</strong> adalah orang yang membuat akun atau memakai
          layanan. <strong>Peminjam</strong> adalah pengguna yang membuat Quest
          untuk meminjam barang. <strong>Pemilik barang</strong> adalah pengguna
          yang menawarkan barangnya melalui Quest. <strong>Quest</strong> adalah
          permintaan peminjaman barang yang dibuat peminjam.
        </p>
        <p>
          Just Lend It bukan marketplace jual-beli. Platform tidak menjual
          barang, tidak memproses pembayaran, dan tidak menyediakan rekening
          bersama atau deposit. Platform berperan sebagai penghubung antara
          peminjam dan pemilik barang di sekitar lokasi mereka.
        </p>
        <h3>Tujuan dan ruang lingkup layanan</h3>
        <p>Layanan ini mencakup fitur yang saat ini tersedia, yaitu:</p>
        <ul>
          <li>
            Pendaftaran akun, verifikasi email dengan kode sekali pakai (OTP),
            masuk, keluar, dan atur ulang kata sandi.
          </li>
          <li>
            Profil komunitas, pengaturan wilayah tampilan, radius pencarian, dan
            lokasi perkiraan privat.
          </li>
          <li>
            Pengelolaan barang yang siap dipinjamkan, termasuk unggah foto
            barang.
          </li>
          <li>
            Pembuatan Quest, penawaran barang oleh pemilik, penerimaan atau
            penolakan tawaran, dan pencatatan serah terima.
          </li>
          <li>
            Chat tawaran untuk berdiskusi, mengirim pesan suara, gambar, video,
            atau dokumen, serta mengusulkan dan menyepakati titik kumpul.
          </li>
          <li>
            Transaksi dengan konfirmasi dua pihak, pengajuan pengembalian,
            penyelesaian transaksi, dan pembukaan permasalahan.
          </li>
          <li>
            Notifikasi dalam aplikasi, sistem reputasi komunitas, pelaporan,
            pemblokiran pengguna, dan panel moderasi pengelola.
          </li>
        </ul>
        <p>
          Beberapa fitur belum tersedia dan tidak menjadi bagian dari layanan
          saat ini, antara lain panggilan suara atau video, pembayaran atau
          deposit, peta lokasi temu di dalam aplikasi, ulasan publik, verifikasi
          identitas atau alamat, dan asuransi barang. Pengelola dapat menambah
          atau menghentikan fitur dengan tetap menghormati ketentuan ini dan
          hukum yang berlaku.
        </p>
        <h3>Persetujuan pengguna</h3>
        <p>
          Dengan mendaftar, mengakses, atau memakai Just Lend It, kamu
          menyatakan telah membaca, memahami, dan menyetujui Syarat dan
          Ketentuan ini beserta <a href="/privacy">Kebijakan Privasi</a>. Jika
          kamu tidak setuju, jangan gunakan layanan. Persetujuan terhadap
          ketentuan ini dicatat saat pendaftaran akun bersama versi dokumen yang
          berlaku.
        </p>
        <h3>Usia dan kelayakan penggunaan</h3>
        <p>
          Layanan ditujukan untuk pengguna berusia minimal 18 tahun atau yang
          telah cakap hukum untuk membuat perjanjian sesuai hukum Indonesia.
          Pengguna di bawah usia tersebut hanya boleh memakai layanan dengan
          persetujuan dan pengawasan orang tua atau wali yang bertanggung jawab.
          Pengelola tidak melakukan verifikasi usia secara otomatis.
        </p>
        <h3>Pembuatan akun dan keakuratan informasi</h3>
        <p>
          Akun harus dibuat dengan informasi yang benar, akurat, dan terkini.
          Alamat email dan username harus unik dan bukan milik orang lain tanpa
          izin. Akun baru aktif setelah alamat email diverifikasi dengan kode
          OTP. Pengelola dapat menolak, membatasi, atau menutup akun yang dibuat
          dengan informasi palsu atau melanggar ketentuan ini.
        </p>
      </section>

      <section id="akun-pengguna" className="legal-section">
        <h2>2. Akun Pengguna</h2>
        <h3>Tanggung jawab keamanan akun</h3>
        <p>
          Kamu bertanggung jawab menjaga kerahasiaan kata sandi, kode OTP, dan
          akses ke perangkatmu. Jangan pernah memberikan kata sandi atau kode
          OTP kepada siapa pun, termasuk pihak yang mengaku sebagai pengelola.
          Kamu disarankan keluar dari akun setelah memakai perangkat bersama.
        </p>
        <h3>Larangan identitas palsu dan penyalahgunaan akun</h3>
        <p>Pengguna dilarang:</p>
        <ul>
          <li>
            Menggunakan identitas, nama, atau username milik orang lain dengan
            maksud menyesatkan.
          </li>
          <li>
            Membuat akun untuk menipu, mengirim spam, atau memalsukan laporan
            dan permasalahan.
          </li>
          <li>
            Mengakses akun, data, atau sistem tanpa izin, termasuk mencoba
            menembus pembatasan keamanan.
          </li>
          <li>
            Menggunakan otomasi, skrip, atau alat lain untuk mengambil data atau
            membebani layanan secara tidak wajar.
          </li>
          <li>
            Memakai akun untuk kegiatan yang melanggar hukum atau merugikan
            pengguna lain.
          </li>
        </ul>
        <h3>Penangguhan dan penghapusan akun</h3>
        <p>
          Pengelola dapat menangguhkan akun yang melanggar ketentuan ini,
          terlibat dalam penyalahgunaan, atau menimbulkan risiko bagi pengguna
          lain. Penangguhan dan alasannya dicatat dalam log audit moderasi. Saat
          ini belum tersedia fitur penghapusan akun mandiri di aplikasi;
          permintaan penghapusan dapat diajukan melalui email resmi pengelola di{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a> dan akan ditangani
          sesuai Kebijakan Privasi serta hukum yang berlaku.
        </p>
      </section>

      <section id="layanan-peminjaman" className="legal-section">
        <h2>3. Layanan Peminjaman Barang</h2>
        <h3>Mekanisme penawaran barang</h3>
        <p>
          Pemilik barang dapat menambahkan barang dengan nama, kategori,
          deskripsi, kondisi, aturan peminjaman, durasi minimum dan maksimum,
          radius berbagi, serta foto. Barang ditampilkan sebagai tersedia selama
          belum dipesan atau dipinjam. Lokasi barang diambil dari koordinat
          lokasi perkiraan pada profil pemilik saat barang dibuat.
        </p>
        <h3>Sistem Quest</h3>
        <p>
          Peminjam membuat Quest berisi judul, nama barang yang dicari,
          kategori, deskripsi, alasan meminjam, tanggal mulai, tanggal target
          pengembalian, dan radius pencarian. Durasi peminjaman paling lama 90
          hari dan tanggal mulai tidak boleh di masa lalu. Quest berlaku selama
          7 hari sejak dibuat; setelah itu Quest tidak lagi ditampilkan kepada
          pemilik barang bila belum diproses.
        </p>
        <h3>Pengajuan dan penerimaan permintaan peminjaman</h3>
        <p>
          Pemilik barang yang memiliki barang sesuai kategori, radius, dan
          durasi dapat menawarkan barangnya untuk satu Quest. Satu Quest hanya
          dapat memiliki satu tawaran aktif pada satu waktu. Selama tawaran
          aktif, Quest tidak ditampilkan di daftar Quest publik. Peminjam
          kemudian memilih untuk menyetujui atau menolak tawaran tersebut.
          Penolakan wajib disertai alasan. Jika ditolak, tawaran berstatus
          ditolak, barang dikembalikan ke status tersedia, dan Quest kembali
          muncul di daftar Quest publik. Jika disetujui, sistem membuat
          transaksi antara peminjam dan pemilik barang.
        </p>
        <h3>Komunikasi antara peminjam dan pemilik barang</h3>
        <p>
          Setelah tawaran barang dikirim, sistem membuka halaman chat khusus
          antara peminta dan pemilik barang. Chat mendukung pesan teks, pesan
          suara, gambar, video, dan dokumen. Kedua pihak dapat mengusulkan titik
          kumpul beserta catatan dan koordinat lokasi bila dilampirkan; titik
          kumpul berstatus disepakati setelah pihak lain menyetujui usulan
          tersebut. Usulan koordinat dapat dibuka melalui tautan peta eksternal.
          Panggilan suara atau video belum tersedia. Pengguna tetap perlu
          mematuhi hukum dan berhati-hatilah dengan permintaan di luar
          kesepakatan, jangan membagikan kode OTP, dan laporkan aktivitas
          mencurigakan melalui fitur laporan.
        </p>
        <h3>Durasi peminjaman dan pengembalian</h3>
        <p>
          Kedua pihak wajib mematuhi tanggal mulai dan tanggal target
          pengembalian yang tercatat pada Quest dan transaksi. Perubahan
          kesepakatan di luar aplikasi tidak mengubah catatan transaksi.
          Peminjam mengajukan pengembalian melalui aplikasi, lalu pemilik barang
          mengonfirmasi bahwa barang telah kembali. Transaksi selesai setelah
          konfirmasi pemilik barang. Selama barang dipinjam atau dalam
          permasalahan, peminjam dapat membagikan lokasi terakhirnya melalui
          tombol di halaman transaksi. Koordinat dan waktu pembagian hanya dapat
          dilihat pengelola untuk membantu pengembalian dan peninjauan
          permasalahan.
        </p>
        <h3>Tanggung jawab kedua pihak selama transaksi</h3>
        <ul>
          <li>
            Pemilik barang bertanggung jawab atas kebenaran informasi barang,
            kondisi barang, dan ketersediaannya.
          </li>
          <li>
            Peminjam bertanggung jawab memakai barang sesuai tujuan, menjaga
            barang dengan baik, dan mengembalikannya tepat waktu.
          </li>
          <li>
            Kedua pihak wajib mengonfirmasi serah terima dan pengembalian hanya
            jika hal itu benar-benar telah terjadi.
          </li>
          <li>
            Kedua pihak bertanggung jawab atas kerugian yang timbul dari
            kelalaian masing-masing sesuai kesepakatan dan hukum yang berlaku.
          </li>
        </ul>
        <h3>Keterlambatan, kehilangan, kerusakan, dan perselisihan</h3>
        <p>
          Keterlambatan pengembalian dapat memengaruhi skor kepercayaan peminjam
          dan dapat memicu penanda risiko internal. Aplikasi tidak mengenakan
          denda otomatis dan tidak menyediakan kompensasi, asuransi, atau dana
          ganti rugi. Kehilangan atau kerusakan barang harus diselesaikan oleh
          peminjam dan pemilik barang sesuai kesepakatan mereka dan hukum yang
          berlaku. Jika terjadi perselisihan, salah satu pihak dapat membuka
          permasalahan sebelum transaksi selesai dan/atau mengirim laporan.
          Pengelola dapat meninjau permasalahan dan laporan melalui panel
          moderasi, lalu memutuskan apakah transaksi boleh dilanjutkan atau
          peminjam dipaksa mengembalikan barang. Bila barang belum diserahkan,
          pengelola dapat membatalkan transaksi. Setiap keputusan wajib disertai
          alasan dan dicatat di log audit. Pengelola tidak menjadi pihak dalam
          perjanjian peminjaman.
        </p>
      </section>

      <section id="hak-kewajiban" className="legal-section">
        <h2>4. Hak dan Kewajiban Pengguna</h2>
        <p>Setiap pengguna wajib:</p>
        <ul>
          <li>
            Memberikan informasi barang dan Quest secara jujur, termasuk kondisi
            barang, kelengkapan, dan batasan pemakaian.
          </li>
          <li>
            Mengunggah foto barang yang benar-benar mewakili barang dan berhak
            untuk dibagikan.
          </li>
          <li>
            Menjaga komunikasi yang sopan, saling menghormati, serta tidak
            melakukan pelecehan, ancaman, ujaran kebencian, atau diskriminasi.
          </li>
          <li>
            Menghormati kesepakatan peminjaman, termasuk durasi, cara pemakaian,
            dan proses pengembalian.
          </li>
          <li>
            Bertanggung jawab atas barang yang dipinjam maupun dipinjamkan
            sesuai kesepakatan.
          </li>
          <li>
            Menggunakan fitur laporan dan permasalahan dengan itikad baik dan
            tidak mengirim laporan palsu.
          </li>
        </ul>
        <p>Pengguna dilarang:</p>
        <ul>
          <li>
            Menggunakan platform untuk penipuan, pencurian, pelecehan, ancaman,
            atau aktivitas ilegal lainnya.
          </li>
          <li>
            Memposting barang yang dilarang hukum, berbahaya, ilegal, hasil
            kejahatan, atau melanggar hak pihak lain.
          </li>
          <li>
            Menjadikan platform sebagai sarana jual-beli, transaksi berbayar,
            atau penggalangan dana.
          </li>
          <li>
            Mengubah, merusak, atau mengganggu layanan dan data pengguna lain.
          </li>
        </ul>
        <p>
          Pengelola dapat menghapus atau menonaktifkan konten yang melanggar,
          serta membatasi akun sesuai bagian Keamanan dan Moderasi.
        </p>
      </section>

      <section id="sistem-reputasi" className="legal-section">
        <h2>5. Sistem Reputasi</h2>
        <p>
          Just Lend It mencatat reputasi komunitas berdasarkan transaksi yang
          telah selesai dan dikonfirmasi melalui aplikasi. Reputasi terdiri
          dari:
        </p>
        <ul>
          <li>
            <strong>Peminjam Handal</strong> — poin kontribusi peminjam yang
            bertambah 3 poin setiap transaksi selesai, dan bertambah 5 poin
            tambahan jika barang dikembalikan tepat waktu. Jika terlambat,
            peminjam hanya menerima 3 poin.
          </li>
          <li>
            <strong>Peminjamkan Handal</strong> — poin kontribusi pemilik barang
            yang bertambah 10 poin setiap transaksi peminjaman selesai
            dikonfirmasi oleh pemilik barang.
          </li>
          <li>
            <strong>Kepercayaan Komunitas</strong> — skor 60 sampai 100 yang
            dihitung dari proporsi pengembalian tepat waktu peminjam pada
            transaksi selesai, beserta jumlah transaksi yang dinilai. Skor baru
            ditampilkan setelah ada transaksi selesai yang dinilai; akun baru
            menampilkan keterangan data belum cukup.
          </li>
        </ul>
        <p>
          Catatan transaksi (peristiwa serah terima, pengajuan pengembalian,
          penyelesaian, permasalahan) dan buku besar poin disimpan untuk
          menghitung reputasi. Pengembalian terlambat sebanyak tiga kali atau
          lebih dapat menandai akun dengan penanda risiko internal. Penanda ini
          bukan temuan pelanggaran, tidak ditampilkan di profil publik, dan
          hanya digunakan untuk kebutuhan moderasi.
        </p>
        <p>
          Reputasi adalah indikator pengalaman komunitas berdasarkan data yang
          tercatat di aplikasi, bukan jaminan mutlak terhadap perilaku, kualitas
          barang, atau keamanan pengguna. Reputasi dapat berubah dan tidak
          menggantikan pertimbanganmu sendiri sebelum melakukan serah terima.
          Fitur ulasan publik dan banding belum tersedia saat ini.
        </p>
      </section>

      <section id="keamanan-moderasi" className="legal-section">
        <h2>6. Keamanan dan Moderasi</h2>
        <ul>
          <li>
            <strong>Peninjauan laporan:</strong> pengguna yang sudah masuk dapat
            melaporkan pengguna, barang, Quest, atau transaksi dengan alasan dan
            deskripsi. Pengelola meninjau laporan melalui panel moderasi dan
            dapat mengubah statusnya menjadi ditinjau, selesai, atau ditutup.
          </li>
          <li>
            <strong>Aktivitas mencurigakan:</strong> platform membatasi jumlah
            percobaan masuk, pendaftaran, verifikasi, permintaan kode, dan
            tindakan lain. Pelanggaran berulang atau aktivitas mencurigakan
            dapat ditindaklanjuti.
          </li>
          <li>
            <strong>Pembatasan atau penangguhan akun:</strong> pengelola dapat
            menangguhkan akun dengan alasan yang dicatat dalam log audit. Akun
            yang ditangguhkan tidak dapat memakai layanan sampai dipulihkan.
          </li>
          <li>
            <strong>Penyelesaian permasalahan:</strong> permasalahan dibuka oleh
            salah satu pihak sebelum transaksi selesai. Status transaksi dan
            Quest berubah menjadi permasalahan dan ditinjau pengelola melalui
            panel moderasi. Pengelola dapat mengizinkan transaksi lanjut,
            memaksa peminjam mengembalikan barang, atau membatalkan transaksi
            bila barang belum diserahkan. Alasan keputusan, keputusan yang
            diambil, admin, dan waktu penyelesaian dicatat.
          </li>
          <li>
            <strong>Keberatan atas tindakan moderasi:</strong> pengguna dapat
            menyampaikan keberatan atau penjelasan melalui email resmi pengelola
            di <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>. Saat ini
            belum tersedia formulir banding khusus di aplikasi.
          </li>
        </ul>
        <p>
          Pengelola berupaya menanggapi laporan secara wajar, tetapi tidak
          menjamin waktu penyelesaian tertentu. Tindakan moderasi tidak
          menghapus kewajiban hukum para pihak yang terlibat.
        </p>
      </section>

      <section id="batas-tanggung-jawab" className="legal-section">
        <h2>7. Batas Tanggung Jawab</h2>
        <p>
          Just Lend It adalah platform penghubung komunitas dan bukan pemilik
          barang yang dipertukarkan. Platform tidak menjadi pihak dalam
          perjanjian peminjaman antara peminjam dan pemilik barang, tidak
          memeriksa atau menjamin kondisi, keamanan, legalitas, atau kelayakan
          barang dan pengguna, serta tidak menjamin bahwa suatu transaksi akan
          selesai tanpa kendala.
        </p>
        <p>
          Pengelola tidak bertanggung jawab atas kerugian yang timbul murni dari
          perbuatan, kelalaian, atau pelanggaran pengguna lain, kecuali sampai
          batas yang ditentukan oleh hukum yang berlaku. Platform tidak
          menyediakan asuransi, jaminan keuangan, pembayaran, atau kompensasi
          atas kehilangan dan kerusakan barang.
        </p>
        <p>
          Tidak ada ketentuan dalam Syarat dan Ketentuan ini yang bermaksud
          menghapus atau membatasi tanggung jawab yang tidak dapat dibatasi
          menurut hukum Indonesia, termasuk tanggung jawab atas kesalahan atau
          kelalaian berat pengelola, atau hak-hak pengguna yang dijamin hukum.
        </p>
      </section>

      <section id="perubahan-ketentuan" className="legal-section">
        <h2>8. Perubahan Ketentuan</h2>
        <p>
          Pengelola dapat memperbarui ketentuan ini untuk menyesuaikan fitur,
          keamanan, atau kewajiban hukum. Versi terbaru selalu dicantumkan
          bersama tanggal pembaruan terakhir di halaman ini. Perubahan yang
          bersifat material akan diinformasikan kepada pengguna melalui halaman
          ini dan/atau fitur notifikasi dalam aplikasi sebelum atau pada saat
          perubahan berlaku.
        </p>
        <p>
          Dengan tetap memakai layanan setelah perubahan berlaku, kamu dianggap
          menyetujui ketentuan yang diperbarui. Jika tidak setuju, kamu dapat
          berhenti memakai layanan dan mengajukan penghapusan data sesuai
          Kebijakan Privasi.
        </p>
      </section>

      <section id="hukum-berlaku" className="legal-section">
        <h2>9. Hukum yang Berlaku</h2>
        <p>
          Syarat dan Ketentuan ini diatur oleh hukum Republik Indonesia,
          termasuk Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data
          Pribadi, Undang-Undang tentang Informasi dan Transaksi Elektronik
          beserta perubahannya, dan peraturan pelaksana yang relevan untuk
          layanan elektronik.
        </p>
        <p>
          Setiap perselisihan diupayakan diselesaikan terlebih dahulu secara
          musyawarah oleh para pihak. Jika musyawarah tidak mencapai
          kesepakatan, penyelesaian dapat dilakukan melalui mekanisme yang
          tersedia menurut hukum Indonesia.
        </p>
      </section>
    </LegalLayout>
  );
}
