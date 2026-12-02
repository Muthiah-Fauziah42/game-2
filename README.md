# Cara membuka demo setelah mengekstrak ZIP

1. Ekstrak seluruh ZIP. Masuk ke folder **belajar-bahasa-arab-mi-kelas-3**, tempat berkas `demo.py` berada.
2. Gunakan komputer yang memiliki **Python 3** dan browser modern. Pada Windows, klik dua kali **Mulai-Demo-Windows.bat**. Jika browser lebih dahulu menampilkan “situs tidak dapat dijangkau”, tunggu terminal menampilkan alamat, lalu muat ulang.
3. Alternatif melalui terminal: jalankan `py -3 demo.py` pada Windows atau `python3 demo.py` pada macOS/Linux. Tidak ada paket Python yang harus dipasang untuk demo.
4. Buka **http://localhost:8000**. Biarkan terminal terbuka selama belajar. Jika port sudah terpakai, jalankan `python3 demo.py --port 8010` (Windows: `py -3 demo.py --port 8010`) lalu buka localhost pada port itu. Akhiri server dengan Ctrl+C.

Halaman awal bertanda **Mode Demo**. Pilih **Alya Zahra** atau **Rafi Hasan** untuk mencoba sebagai siswa. Pilih **Bu Salma** untuk melihat contoh dashboard guru. Gunakan alamat localhost yang sama agar progres bisa ditemukan kembali. Membuka `index.html` dengan klik ganda akan melewati server yang menyediakan materi dan waktu pengiriman.

### Coba satu alur lengkap

- Masuk sebagai **Alya**, buka **Belajar per Bab → Bab 1 → Kalam**. Buka contoh matematika. Dengarkan teman menanyakan pelajaran hari Senin, dengarkan jawabannya, lalu mulai Paket 3.
- Tekan **Rekam Jawabanku**, izinkan mikrofon, ucapkan jawaban dan tekan **Berhenti**. Centang muncul setelah penyimpanan selesai. Dengarkan hasil atau rekam ulang. Jika izin ditolak, ubah izin mikrofon untuk localhost pada pengaturan situs. Jika penyimpanan gagal, gunakan **Coba simpan lagi**.
- Buka **Bab 2 → Latihan wajib → nomor 26** untuk mencoba keyboard. Nomor 1–10 adalah Istima’, 11–20 Qira’ah, 21–25 Kalam, dan 26–30 Kitabah. Klik nomor lain dan muat ulang, lalu kembali ke nomor 26. Keyboard fisik Arab juga bisa digunakan.
- Untuk mencoba pemeriksaan tanpa mengerjakan 30 soal dahulu, buka **Nilai Saya → Latihan per Bab**. Sudah ada satu kiriman contoh Bab 2 dari Alya. Keluar dan masuk sebagai **Bu Salma**. Pilih **Latihan per Bab → Nama-nama hewan**. Buka hasil Alya, putar setiap rekaman, beri nilai dan catatan. Setelah lima rekaman diperiksa, buka lagi akun Alya untuk melihat nilai akhirnya. Akun Rafi memiliki riwayat sendiri.
- Untuk memeriksa rekap 50 soal, pilih **Latihan Keseluruhan Bab** di dashboard guru. Buka hasil contoh untuk melihat rincian per bab dan keterampilan.

Demo memakai IndexedDB per browser untuk draf, riwayat dan rekaman. Nama, nilai awal, dan suara pada kiriman contoh merupakan data fiktif. Waktu percobaan baru berasal dari proses Python pada komputer yang menjalankan localhost. Data demo dapat diulang dari awal dengan menghapus data situs localhost melalui pengaturan browser. Tindakan itu menghapus seluruh percobaan demo pada alamat tersebut.

## Isi proyek

| Lokasi | Isi |
|---|---|
| `web/` | Situs HTML, CSS dan JavaScript. Tidak memerlukan proses build, CDN, atau instalasi npm. |
| `web/data/materi.json` | 60 kartu kosakata; kalimat, terjemahan, peran dialog, pola dan cerita pendek. |
| `web/data/paket.json` | Seluruh nomor latihan beserta pilihan, kunci atau contoh lisan, alasan dan rujukan. |
| `web/data/demo.js` | Dua siswa fiktif, satu guru fiktif dan definisi percobaan contoh. |
| `web/audio/` | 209 MP3 bahasa Arab. Suara sintetis eSpeak NG, disiapkan terlebih dahulu dari teks berharakat. Web memutar berkas dan dapat mengulang audio tanpa layanan suara. |
| `web/img/`, `web/font/` | 60 ilustrasi kosakata PNG berbasis Noto Color Emoji, font Noto Naskh Arabic lokal, dan keterangan lisensi. |
| `web/config.js`, `web/vercel.json` | Contoh konfigurasi tanpa rahasia dan konfigurasi hosting statis. |
| `supabase/` | Skema, hak akses, bank koreksi server, bucket rekaman privat dan bucket audio pelajaran. |
| `PETA-RUJUKAN.md` | Peta materi buku Umi Kholila, ringkasan tiap bab dan rujukan halaman cetak per keterampilan. |
| `tests/` | Pemeriksaan jumlah dan audio, uji browser, serta uji aturan database lokal. |

### Jumlah latihan

| Jenis | Paket × soal | Jumlah nomor |
|---|---:|---:|
| Per bagian, opsional | 6 bab × 5 bagian × 3 paket × 10 | 900 |
| Wajib per bab | 6 × 30 | 180 |
| Keseluruhan | 1 × 50 | 50 |
| **Total** | **97 paket** | **1.130** |

Paket keseluruhan memuat 9 soal dari masing-masing Bab 1 dan 2, serta 8 soal dari masing-masing Bab 3–6. Pembagiannya 14 Istima’, 12 Qira’ah, 12 Kalam dan 12 Kitabah. Paket campuran menggunakan kembali sebagian butir yang sudah dipelajari.

## Mengunggah dengan GitHub Desktop

1. Setelah siap, buat repository lokal kosong melalui **File → New repository** di GitHub Desktop. Beri nama `belajar-bahasa-arab-mi-kelas-3`. Pilih folder induk di luar folder hasil ekstraksi.
2. Salin **isi** folder hasil ekstraksi ke dalam folder repository baru. Di tingkat paling atas harus terlihat `web`, `supabase`, dan `README.md`.
3. Di tab **Changes**, periksa daftar berkas, isi ringkasan commit, lalu klik **Commit to main**. Pilih **Publish repository**. Repository privat dapat dipilih jika sekolah ingin membatasi akses sumber.
4. Sesudah mengubah konfigurasi atau soal, buat commit baru dan klik **Push origin**.

Panduan resmi: [GitHub Desktop](https://docs.github.com/en/desktop/adding-and-cloning-repositories).

## Menyiapkan Supabase sekolah

1. Buat proyek Supabase khusus sekolah. Pada **SQL Editor**, jalankan seluruh `supabase/01-schema.sql` satu kali pada proyek baru, kemudian `02-bank.sql` dan `03-audio.sql`. Jalankan sebelum membuat pengguna. Skema pertama membuat pemicu profil untuk akun baru. Berkas di folder `tests` khusus database uji lokal.
2. Verifikasi bahwa ada 97 baris dalam `private.bank` melalui SQL Editor. Di **Storage**, bucket **kalam** harus privat dan bucket **pelajaran** publik. Unggah **isi** folder `web/audio` ke akar bucket **pelajaran**. Nama MP3 dipakai langsung oleh bank materi.
3. Aktifkan login email dan kata sandi pada **Authentication**. Atur **Site URL** ke alamat Vercel sekolah ketika alamat tersebut sudah tersedia. Untuk tes localhost tambahkan URL lokal ke daftar pengalihan yang diizinkan. Jika konfirmasi email diaktifkan, siswa perlu membuka tautan konfirmasi sebelum masuk. Pengelola juga dapat membuat akun percobaan yang sudah dikonfirmasi di Dashboard.
4. Salin **Project URL** dan **publishable key** dari pengaturan API proyek. Tempatkan keduanya dalam `web/config.js`. Publishable key memang dipakai oleh browser. Kunci `service_role`, secret key, kata sandi database dan token pengelola harus disimpan di luar repository.

```js
window.SCHOOL = {
  mode: "sekolah",
  url: "https://PROJECT-REF.supabase.co",
  publishableKey: "GANTI_DENGAN_PUBLISHABLE_KEY",
  timeZone: "Asia/Jakarta",
  audioBase: "https://PROJECT-REF.supabase.co/storage/v1/object/public/pelajaran/"
};
```

Ganti kedua `PROJECT-REF` dengan referensi proyek yang sama. `audioBase` diakhiri garis miring. Lokasi `audio/` bawaan juga bisa digunakan saat sekolah memilih melayani MP3 pelajaran bersama situs; rekaman jawaban sekolah tetap disimpan di bucket privat. Pilihan zona sekolah misalnya `Asia/Jakarta`, `Asia/Makassar`, dan `Asia/Jayapura`.

Panduan resmi: [API keys](https://supabase.com/docs/guides/getting-started/api-keys), [login email](https://supabase.com/docs/guides/auth/passwords), [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security), [akses Storage](https://supabase.com/docs/guides/storage/security/access-control).

### Menetapkan guru pertama

1. Pada mode sekolah, calon guru mendaftar melalui **Daftar sebagai siswa**, mengisi nama lengkap, kelas dan email, lalu menyelesaikan konfirmasi sesuai pengaturan sekolah.
2. Pengelola memverifikasi identitas, membuka **Authentication → Users**, lalu menyalin UUID akun yang benar.
3. Jalankan perintah berikut sekali di **SQL Editor** dengan UUID tersebut.

```sql
update public.profiles
set role = 'guru'
where id = 'GANTI-DENGAN-UUID-GURU'::uuid
returning id, name, role;
```

4. Pastikan perintah mengembalikan satu akun yang dimaksud. Masuk kembali. Untuk guru berikutnya, guru yang sudah berwenang membuka **Dashboard guru → Persetujuan akun guru**, memeriksa identitas dan UUID, lalu menyetujui. Pendaftaran biasa selalu menghasilkan peran siswa.

### Hak akses dan penilaian

- RLS membatasi pembacaan profil serta riwayat ke pemiliknya atau guru. Klien tidak memiliki hak mengubah sendiri peran, skor, jam kirim atau hasil koreksi. Setiap pemanggilan fungsi penilaian guru memeriksa peran di database.
- Pengiriman menjalankan `submit_mi`. Fungsi memeriksa paket, jumlah jawaban, pilihan yang sah, teks Arab dan keberadaan rekaman privat untuk pemilik, percobaan, serta nomor yang tepat. Fungsi menilai jawaban otomatis, memberi waktu server, dan menggunakan UUID percobaan untuk pengiriman ulang yang idempoten. Setiap latihan baru sesudah pengiriman mendapat UUID baru.
- Rekaman disimpan di `kalam/<UUID siswa>/<UUID percobaan>/<indeks nomor>/<UUID berkas>`. Pembacaan memerlukan sesi siswa pemilik atau guru. Aplikasi mengambil isi berkas dengan token login dan memutarnya melalui URL objek browser. Rekaman ulang mendapat nama baru sehingga berkas yang sudah menjadi bukti jawaban tidak tertimpa.
- Nilai sementara menggunakan jumlah benar dibagi jumlah yang sudah diperiksa. Skor akhir menggunakan jumlah benar dibagi jumlah soal, dikali 100. Rekap kelas menghitung percobaan selesai dinilai yang paling baru per siswa di paket terpilih. Siswa yang sudah mengirim dan menunggu guru masuk hitungan “sudah mengerjakan”. Riwayat semua percobaan tetap ada.
- Draf yang belum dikirim disimpan pada browser yang dipakai anak. Untuk mode sekolah, rekaman dikirim ke Supabase sebelum nomor mendapatkan centang. Jika unggahan gagal, salinan sementara bisa dicoba lagi pada perangkat tersebut. Satu rekaman dibatasi 10 MiB. Masuk di perangkat lain menampilkan hasil yang telah dikirim.
- Teks soal, contoh jawaban dan materi tersedia sebagai aset pembelajaran. Nilai resmi tetap dihitung oleh bank koreksi di server. Aplikasi ini ditujukan untuk latihan mandiri dengan pembahasan.

## Menerbitkan melalui Vercel

1. Commit dan **Push origin** setelah `web/config.js` siap. Di Vercel, pilih **Add New → Project**, hubungkan GitHub, dan pilih repository.
2. Pilih **Root Directory** `web` dan preset **Other**. Folder itu memiliki `index.html` dan `vercel.json`. Konfigurasinya memakai direktori keluaran `.` tanpa perintah build. Server Python hanya dipakai untuk demo lokal.
3. Pilih **Deploy**. Sesuaikan Site URL dan daftar URL pengalihan di Supabase. Uji dari alamat HTTPS Vercel untuk mengizinkan mikrofon di HP. Setelah perubahan berikutnya dipush, periksa deployment baru.

Panduan resmi: [Konfigurasi build Vercel](https://vercel.com/docs/builds/configure-a-build).

## Mengembangkan bank soal

Di `web/data/paket.json`, setiap paket mempunyai daftar `questions`. Tambahkan butir ke daftar yang sesuai. Komponen navigator, pembahasan, penghitung progres dan rumus nilai membaca panjang daftar. Istima’, Qira’ah, Kalam dan Qawaid mendukung 10–20 butir per paket bagian. Kitabah tetap 10. Dua nomor terakhir dikelompokkan sesuai sisa isi paket. Pertahankan ukuran dan distribusi kedua jenis evaluasi campuran.

Untuk pilihan ganda, isi tiga pilihan berbeda dan satu kunci. Untuk Kitabah, masukkan setiap variasi sah ke `answers`; penilaian mengabaikan harakat, tatwil dan spasi berlebih. Untuk Kalam, isi ucapan lawan bicara, audio, contoh jawaban dan rubrik. Tambahkan audio Arab asli atau sintetis yang sesuai transkrip dan simpan berkasnya. Jalankan `python3 supabase/buat_bank.py` untuk menyelaraskan SQL dengan JSON. Periksa sebelum menerbitkan dan jalankan kembali `02-bank.sql` pada proyek tujuan. Pertahankan urutan dan kunci paket yang sudah memiliki hasil siswa. Untuk perubahan paket aktif yang mengubah susunan soal, gunakan ID versi baru dan perbarui tautan pemilihnya agar riwayat lama tetap dapat dibuka dengan susunan awal.

## Pengujian yang sudah dijalankan

| Pemeriksaan lokal | Hasil |
|---|---|
| Bank data dan aset | 97 paket, 1.130 nomor; distribusi keterampilan dan bab benar. Pilihan ganda memiliki satu kunci yang cocok. Seluruh 209 MP3 berhasil didekode menjadi audio PCM yang tidak senyap. |
| Browser Chromium, tampilan ponsel | Navigasi nomor, mengubah jawaban, centang, memuat ulang draf, penolakan kiriman kosong, pengiriman, waktu server demo dan pembahasan berpasangan berjalan. |
| Empat keterampilan | Pemutaran MP3; perekaman dan putar balik dengan mikrofon simulasi; penolakan izin; kegagalan penyimpanan simulasi dan percobaan ulang; keyboard RTL, hapus, dan jawaban tanpa harakat. |
| Pengiriman paket | Satu paket pilihan ganda, satu paket seluruhnya Kalam, satu paket wajib 30 nomor dan paket keseluruhan 50 nomor diuji melalui browser. Nomor otomatis mendapat nilai, sedangkan rekaman menunggu guru. |
| Dua siswa dan satu guru | Rafi tidak bisa membuka detail hasil Alya lewat alamat langsung dalam demo. Guru memeriksa lima rekaman contoh, memberi catatan, lalu Alya melihat skor akhir dan catatan pada akunnya. |
| SQL PostgreSQL 16 lokal | Skema, kunci 97 paket, dan fungsi dijalankan menggunakan tabel uji pengganti Auth/Storage. Diuji pembatasan antar-siswa, akses guru, peran awal, pengiriman ganda, koreksi tulisan tanpa harakat, kaitan rekaman dengan nomor, dan pembaruan nilai lisan. |

Perintah pemeriksaan data: `python3 tests/periksa_bank.py`. Tambahkan `--audio` jika FFmpeg terpasang. Untuk uji browser pengembang, jalankan demo, pasang Playwright Python dengan Chromium, lalu jalankan `python3 tests/uji_browser.py` dan `python3 tests/uji_paket.py`. Variabel `CHROMIUM_PATH` dapat menunjuk executable Chromium lokal. Perangkat siswa cukup memakai browser.

### Pengujian setelah Supabase sekolah terhubung

1. Daftarkan dua siswa uji dan seorang guru. Periksa konfirmasi email, login kembali, kelas, serta persetujuan akun guru berikutnya.
2. Dengan siswa pertama, kirim latihan dan rekaman nyata dari HP sekolah. Periksa suara asli mikrofon, volume, izin browser dan unggah ulang setelah koneksi terputus. Periksa pelafalan MP3 sintetis bersama guru bahasa Arab sebelum digunakan di kelas.
3. Masuk sebagai siswa kedua. Coba buka tautan hasil siswa pertama dan berkas privatnya. Pastikan hasil serta rekaman tidak dapat dibaca. Masuk sebagai guru dan periksa akses yang sesuai.
4. Beri nilai satu jawaban Kalam, buka kembali akun pemiliknya, lalu periksa skor dan zona waktu. Ulangi paket untuk memastikan ringkasan kelas memakai nilai akhir terbaru dan kedua percobaan masih muncul.
5. Periksa keenam kartu, pemutar, font dan keyboard pada URL Vercel. Penyediaan akun, pengiriman email, transport unggahan Storage, mikrofon fisik dan deployment Vercel perlu diuji di lingkungan sekolah.

