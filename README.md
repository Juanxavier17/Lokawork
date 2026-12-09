# Lokawork - Aplikasi Manajemen Tugas Modern

Proyek Website To-Do List **Lokawork** berbasis **HTML, CSS, dan JavaScript murni (Vanilla JS)** yang dikembangkan khusus untuk memenuhi seluruh kriteria dan rubrik penilaian **Uji Kompetensi Keahlian (UKK) Rekayasa Perangkat Lunak** serta **Standar Kompetensi Kerja Nasional Indonesia (SKKNI / BNSP)**.

---

## 📋 Daftar Fitur Minimal UKK (100% Terpenuhi)

| No | Fitur | Keterangan & Implementasi |
|:--:|:---|:---|
| 1 | **Setup** | VS Code & ESLint terkonfigurasi penuh dengan **0 error** (`npm run lint`). Disertai `.vscode/settings.json` dan `.vscode/extensions.json`. |
| 2 | **Create** | Form penambahan tugas baru dengan opsi tenggat waktu (*deadline*) dan status awal (`To Do`, `In Progress`, `Done`). Mendukung tombol Enter & klik. |
| 3 | **Read** | Daftar seluruh tugas ditampilkan rapi lengkap dengan judul, tanggal pembuatan, badge deadline, dan status terkini. Terdapat ringkasan statistik (Total, To Do, In Progress, Done) dan progress bar penyelesaian. |
| 4 | **Update** | Pengubahan status tugas secara langsung (`To Do` / `In Progress` / `Done`) via dropdown interaktif di tiap kartu tugas, serta fitur edit judul dan deadline tugas via modal. |
| 5 | **Delete** | Penghapusan tugas dengan modal dialog konfirmasi yang aman untuk mencegah ketidaksengajaan. |
| 6 | **Filter** | Filter tugas dinamis berdasarkan status (`Semua`, `To Do`, `In Progress`, `Done`) disertai badge jumlah item, plus fitur pencarian real-time (*search*). |
| 7 | **Validasi** | Input kosong atau hanya spasi otomatis ditolak dengan pesan error yang jelas dan interaktif. **Bebas dari error di Console browser (0 error console)**. |

---

## ✨ Fitur Unggulan Tambahan

1. **Tingkat Prioritas Tugas & Pengurutan Bertingkat (Hierarchical Sorting)**:
   - Opsi prioritas tugas pada form input dan modal edit: **Tinggi 🔴**, **Sedang 🟡**, **Rendah 🟢**.
   - Menerapkan algoritma **Multi-Level Sorting**:
     - *Level 1*: Prioritas utama berdasarkan tingkat kepentingan (Tinggi > Sedang > Rendah).
     - *Level 2*: Jika prioritas sama, otomatis diurutkan berdasarkan tenggat waktu (*deadline*) terdekat.
     - *Level 3*: Tugas yang telah berstatus `Done` secara otomatis diturunkan ke bagian bawah.
   - Memperkuat pemenuhan unit kompetensi BNSP *J.620100.004.02 (Penggunaan Struktur Data)* dan *J.620100.017.02 (Pemrograman Terstruktur)*.
2. **Integrasi Cloud Database Supabase (Hybrid Architecture)**:
   - Terkoneksi secara *real-time* ke database PostgreSQL di cloud via **Supabase**.
   - Dilengkapi indikator status database interaktif di header (`🟢 Supabase Cloud` / `🟡 Local Storage`).
   - Menggunakan arsitektur *Hybrid Fallback*: jika perangkat offline atau koneksi internet bermasalah, aplikasi otomatis beralih ke `localStorage` tanpa menimbulkan crash atau error di console browser (**0 error console**).
3. **Tenggat Waktu (Deadline) Interaktif**:
   - Pemilihan tanggal tenggat waktu pada form tambah dan modal edit tugas.
   - Badge status deadline dinamis:
     - 🔴 **Terlewat**: Muncul jika tugas belum selesai dan tanggal deadline sudah lewat.
     - 🟡 **Hari Ini**: Menandai tugas yang harus diselesaikan hari ini.
     - 🔵 **Besok / Mendatang**: Menampilkan sisa waktu penyelesaian.
     - ⚪ **Selesai**: Ditampilkan redup saat tugas sudah berstatus `Done`.
4. **Pengubah Tema (Dark Mode & Light Mode)**:
   - Tombol toggle di header dengan ikon Matahari / Bulan serta *Segmented Switch* (`Terang` / `Gelap`) di sidebar.
   - Transisi warna yang halus (*smooth transition*) pada background, kartu, form, dan modal.
   - Preferensi tema tersimpan otomatis di `localStorage` dan tersinkronisasi dengan preferensi tema sistem pengguna.
5. **Kalender Interaktif & Day Inspector**:
   - Dilengkapi **Mini Kalender** pada panel samping serta tampilan **Kalender Bulanan Penuh** dengan indikator titik warna sesuai tingkat prioritas tugas di tiap tanggal.
   - Panel **Day Inspector** di sebelah kanan kalender menampilkan daftar tugas pada tanggal yang dipilih, lengkap dengan *progress bar* penyelesaian harian dan tombol cepat tambah tugas di tanggal tersebut.
6. **Gudang Arsip Tugas (Task Archiving System)**:
   - Memungkinkan pengguna mengarsipkan tugas satu per satu maupun mengarsipkan seluruh tugas yang telah selesai sekaligus (**Arsipkan Selesai**) agar ruang kerja utama tetap bersih.
   - Halaman khusus **Arsip** di sidebar menampilkan seluruh tugas yang diarsipkan dengan fitur pencarian arsip, pemulihan tugas (**Pulihkan dari Arsip** / **Pulihkan Semua**), serta penghapusan permanen.
7. **Widget Produktivitas & Fokus Utama (Side Panel)**:
   - Menampilkan kartu **Fokus Utama** yang secara cerdas memilih 1 tugas aktif paling mendesak berdasarkan prioritas tertinggi dan tenggat waktu terdekat, lengkap dengan tombol penyelesaian instan.
   - Dilengkapi jam & tanggal *real-time* serta sapaan waktu dinamis (*Selamat Pagi, Siang, Sore, Malam*).

---

## 🎯 Penerapan Guidelines & Best Practices (Kode J.620100.016.01)



1. **Penamaan Jelas (Meaningful Names)**:
   - Menggunakan camelCase yang deskriptif: `taskList`, `taskForm`, `taskInput`, `deadlineInput`, `themeToggleButton`, `renderTasks()`, `calculateStatistics()`.
   - Menghindari singkatan atau nama ambigu seperti `x1`, `temp`, atau `a`.
2. **Format Konsisten (Consistent Indentation)**:
   - Konsisten menggunakan **indentasi 2 spasi** di seluruh file (HTML, CSS, JS).
   - Tidak mencampur tab dan spasi.
3. **Komentar Seperlunya**:
   - Komentar hanya diletakkan pada awal blok fungsi atau logika penting (misal: `// Validasi input`, `// Render daftar tugas ke DOM`, `// Mengganti tema aplikasi`).
   - Tidak ada spam komentar di setiap baris kode.
4. **Penggunaan `const` & `let`**:
   - Seluruh variabel menggunakan `const` (nilai tetap) atau `let` (nilai dapat berubah).
   - **Nol penggunaan keyword `var`**.
5. **Perbandingan dengan `===`**:
   - Seluruh perbandingan logika menggunakan operator kesetaraan ketat `===` dan `!==`.
6. **Satu Fungsi Satu Tugas (Single Responsibility Principle)**:
   - Setiap fungsi memiliki tanggung jawab tunggal yang terisolasi dan mudah diuji, seperti `renderTasks()`, `validateTaskTitle()`, `saveTasksToStorage()`, `getDeadlineStatus()`, dan `handleToggleTheme()`.

---

## 🏆 Pemenuhan 8 Unit Kompetensi BNSP

1. **J.620100.004.02 - Menggunakan Struktur Data**:
   - Penggunaan struktur data *Array of Objects* untuk entitas task (`id`, `title`, `status`, `deadline`, `createdAt`).
2. **J.620100.009.01 - Menggunakan Spesifikasi Program**:
   - Menerapkan seluruh spesifikasi kebutuhan aplikasi to-do list secara akurat.
3. **J.620100.010.01 - Menerapkan Perintah Eksekusi Bahasa Pemrograman**:
   - Pemanfaatan HTML5 Semantic, CSS3 modern (Variables, Flexbox, CSS Grid, Transitions, Dark Mode), dan JavaScript ES6+.
4. **J.620100.011.01 - Melakukan Instalasi Software Tools Pemrograman**:
   - Instalasi Node.js, npm, package `eslint`, `@eslint/js`, dan `globals`.
5. **J.620100.012.01 - Melakukan Pengaturan Software Tools Pemrograman**:
   - Konfigurasi `.vscode/settings.json`, `.vscode/extensions.json`, dan `eslint.config.mjs`.
6. **J.620100.016.01 - Menulis Kode Sesuai Guidelines dan Best Practices**:
   - Kode bersih, modular, konsisten 2 spasi, strict equality, dan bebas dari warning/error linter.
7. **J.620100.017.02 - Mengimplementasikan Pemrograman Terstruktur**:
   - Alur kode terstruktur: Theme & State Management -> Validation -> Storage Handler -> Presentation Layer (DOM Rendering).
8. **J.620100.025.02 - Melakukan Debugging**:
   - Bebas runtime error, penanganan error storage dengan `try...catch`, sanitasi input untuk mencegah XSS (`textContent`), dan 0 error pada developer console.

---

## 🚀 Cara Menjalankan Proyek

### 1. Buka di Browser
Anda dapat langsung membuka file `index.html` dengan cara:
- Klik dua kali file `index.html` pada File Explorer, **atau**
- Klik kanan file `index.html` di VS Code dan pilih **"Open with Live Server"**.

### 2. Menjalankan Pengecekan Linter (ESLint)
Untuk membuktikan bahwa kode telah memenuhi standar dan **0 error**:
```bash
npm run lint
```
Jika tidak ada output pesan kesalahan, berarti kode 100% lolos inspeksi linter.

---

## 📂 Struktur Berkas
```text
├── .vscode/
│   ├── settings.json       # Konfigurasi editor VS Code (2 spasi, auto format)
│   └── extensions.json     # Rekomendasi ekstensi VS Code (ESLint, Prettier, Live Server)
├── assets/
│   └── lokalogo.png        # Logo resmi Lokawork
├── index.html              # Struktur semantic HTML5 antarmuka aplikasi
├── style.css               # Gaya tampilan CSS3 modern, responsif & Dark Mode
├── db.js                   # Modul database Supabase & LocalStorage (Data Layer)
├── app.js                  # Modul antarmuka, interaksi & logika UI (Presentation Layer)
├── eslint.config.mjs       # Konfigurasi ESLint Flat Config
├── package.json            # Konfigurasi proyek npm dan script linter
└── README.md               # Dokumentasi lengkap proyek UKK
```
