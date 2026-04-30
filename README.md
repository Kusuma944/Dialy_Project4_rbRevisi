# 🎓 AlumniFinder

> Sistem pencarian alumni berbasis AI yang terintegrasi dengan Google Sheets, PDDikti, Tavily, dan Groq.

[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-222?style=flat-square&logo=github)](https://pages.github.com/)
[![Tavily](https://img.shields.io/badge/AI%20Search-Tavily-4F46E5?style=flat-square)](https://tavily.com)
[![Groq](https://img.shields.io/badge/AI%20Summary-Groq%20LLaMA3-FF6B35?style=flat-square)](https://console.groq.com)
[![PDDikti](https://img.shields.io/badge/Verifikasi-PDDikti-1D4ED8?style=flat-square)](https://pddikti.kemdiktisaintek.go.id)

---

## 📋 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Fitur](#-fitur)
- [Arsitektur Sistem](#-arsitektur-sistem)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Cara Setup](#-cara-setup)
- [Konfigurasi API](#-konfigurasi-api)
- [Struktur File](#-struktur-file)
- [Keterbatasan Teknis](#-keterbatasan-teknis)
- [Deployment](#-deployment-github-pages)
- [FAQ](#-faq)

---

## 📖 Tentang Proyek

AlumniFinder adalah aplikasi web pencarian alumni yang dibangun sebagai tugas mata kuliah Pemrograman Web. Aplikasi ini memungkinkan pengguna mencari data alumni berdasarkan nama, NIM, kampus, atau fakultas — lalu menampilkan hasil dari berbagai sumber secara terintegrasi.

Seluruh aplikasi berjalan **murni di browser** (client-side) tanpa memerlukan server backend, sehingga dapat di-deploy gratis melalui GitHub Pages dan dijalankan tanpa Laragon, XAMPP, atau server lokal apapun.

---

## ✨ Fitur

| Fitur | Status | Deskripsi |
|---|---|---|
| Pencarian nama / NIM | ✅ Aktif | Cari alumni berdasarkan nama lengkap, sebagian nama, atau NIM |
| Filter kampus & fakultas | ✅ Aktif | Filter hasil berdasarkan institusi dan jurusan |
| Pencarian web AI (Tavily) | ✅ Aktif | Menelusuri LinkedIn, Instagram, GitHub, dan web lainnya |
| Ringkasan AI (Groq) | ✅ Aktif | Merangkum hasil pencarian secara otomatis dengan LLaMA3 |
| Integrasi Google Sheets | ✅ Aktif | Load database alumni langsung dari spreadsheet |
| Verifikasi PDDikti | ✅ Aktif | Tombol redirect ke PDDikti untuk verifikasi resmi |
| Modal detail alumni | ✅ Aktif | Pop-up detail lengkap per alumni |
| Sort hasil pencarian | ✅ Aktif | Urutkan berdasarkan relevansi, nama, atau tahun lulus |
| Dark mode UI | ✅ Aktif | Tampilan gelap yang responsif untuk mobile & desktop |
| Data demo bawaan | ✅ Aktif | 6 data demo aktif jika Sheets belum dikonfigurasi |

---

## 🏗 Arsitektur Sistem

```
┌─────────────────────────────────────────────────────┐
│                    BROWSER (Client)                  │
│                                                     │
│   index.html ──── style.css ──── app.js             │
│                       │                             │
│          ┌────────────┼────────────┐                │
│          ▼            ▼            ▼                │
│   Google Sheets   Tavily API   Groq API             │
│   (Database)    (Web Search)  (AI Summary)          │
│                                                     │
│          └────────────┬────────────┘                │
│                       ▼                             │
│              Render Kartu Alumni                    │
│         (nama, NIM, job, LinkedIn, IG)              │
└─────────────────────────────────────────────────────┘
                        │
                        ▼
            PDDikti (redirect verifikasi)
```

Alur kerja:
1. Pengguna buka web → app.js otomatis load data Google Sheets (jika SHEET_ID diisi)
2. Pengguna ketik query → app filter data lokal dari Sheets/demo
3. Jika Tavily aktif → paralel search ke internet (LinkedIn, IG, dll)
4. Hasil lokal + web digabungkan oleh `mergeResults()`
5. Jika Groq aktif → AI buat ringkasan hasil
6. Kartu alumni ditampilkan lengkap dengan tombol PDDikti, LinkedIn, Instagram

---

## 🔧 Teknologi yang Digunakan

| Teknologi | Versi / Tipe | Fungsi | Biaya |
|---|---|---|---|
| HTML5 + CSS3 | Native browser | Tampilan antarmuka | Gratis |
| JavaScript ES6+ | Native browser | Logika aplikasi | Gratis |
| Google Sheets API | Feeds API v1 | Database alumni (140rb+ data) | Gratis |
| Tavily Search API | REST API | Pencarian web AI (LinkedIn, IG, dll) | Gratis (1000 req/bulan) |
| Groq API | REST API + LLaMA3-8B | Ringkasan cerdas hasil pencarian | Gratis |
| PDDikti | Redirect link | Verifikasi data mahasiswa resmi | Gratis |
| GitHub Pages | Static hosting | Deploy web tanpa server | Gratis |

---

## 🚀 Cara Setup

### Prasyarat

- Browser modern (Chrome, Firefox, Edge)
- Akun GitHub (untuk deploy)
- Akun Tavily — daftar di [tavily.com](https://tavily.com) *(gratis)*
- Akun Groq — daftar di [console.groq.com](https://console.groq.com) *(gratis)*

### Langkah 1 — Clone / Download

```bash
# Clone repo
git clone https://github.com/username/alumni-finder.git

# Atau download ZIP langsung dari GitHub
```

### Langkah 2 — Konfigurasi `app.js`

Buka file `app.js` dan isi 3 variabel di bagian paling atas:

```javascript
// ① Tavily API Key — daftar di https://tavily.com
const TAVILY_API_KEY = 'tvly-xxxxxxxxxxxxxxxxxxxx';

// ② Groq API Key — daftar di https://console.groq.com
const GROQ_API_KEY = 'gsk_xxxxxxxxxxxxxxxxxxxx';

// ③ Google Sheets ID — ambil dari URL spreadsheet
// https://docs.google.com/spreadsheets/d/ [INI_SHEET_ID] /edit
const SHEET_ID = '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms';
```

### Langkah 3 — Sesuaikan nama kolom (jika perlu)

Jika nama kolom di spreadsheetmu berbeda, sesuaikan di bagian `COL`:

```javascript
const COL = {
  nama:       'Nama',         // ← sesuaikan dengan header kolom di Sheets
  nim:        'NIM',
  kampus:     'Kampus',
  fakultas:   'Fakultas',
  tahun:      'Tahun Lulus',
  job:        'Pekerjaan',
  perusahaan: 'Perusahaan',
  linkedin:   'LinkedIn',
  email:      'Email',
};
```

### Langkah 4 — Jalankan

Tidak perlu server! Cukup buka `index.html` langsung di browser, atau deploy ke GitHub Pages.

---

## 🔑 Konfigurasi API

### Tavily API

| Item | Detail |
|---|---|
| Daftar di | https://tavily.com |
| Format key | `tvly-xxxxxxxxxxxxxxxxxxxxxxxxx` |
| Free tier | 1.000 request / bulan |
| Fungsi | Mencari profil alumni di seluruh internet |
| Domain yang dicari | linkedin.com, instagram.com, github.com, twitter.com, facebook.com |
| Lokasi di kode | `app.js` baris 1 → `const TAVILY_API_KEY` |

### Groq API

| Item | Detail |
|---|---|
| Daftar di | https://console.groq.com |
| Format key | `gsk_xxxxxxxxxxxxxxxxxxxxxxxxx` |
| Free tier | Tidak terbatas untuk LLaMA3-8B |
| Model digunakan | `llama3-8b-8192` |
| Fungsi | Membuat ringkasan cerdas hasil pencarian dalam Bahasa Indonesia |
| Lokasi di kode | `app.js` baris 2 → `const GROQ_API_KEY` |

### Google Sheets

| Item | Detail |
|---|---|
| Format | Google Sheets publik (Anyone with link can view) |
| API yang digunakan | Sheets Feeds API v1 (tidak butuh API key) |
| Cara ambil Sheet ID | Dari URL: `docs.google.com/spreadsheets/d/[SHEET_ID]/edit` |
| Kolom yang dibutuhkan | Nama, NIM, Kampus, Fakultas, Tahun Lulus, Pekerjaan (minimal) |
| Lokasi di kode | `app.js` baris 3 → `const SHEET_ID` |

---

## 📁 Struktur File

```
alumni-finder/
│
├── index.html          # Struktur halaman utama
│   ├── Header + logo
│   ├── Search box + filter
│   ├── Progress bar
│   ├── AI answer box
│   ├── Stats row
│   ├── Result cards
│   └── Modal detail
│
├── style.css           # Semua styling dark mode
│   ├── CSS Variables (warna, font, spacing)
│   ├── Header
│   ├── Search & filter
│   ├── Alumni card
│   ├── Modal
│   └── Responsive breakpoints
│
└── app.js              # Semua logika aplikasi
    ├── Konfigurasi (API keys, COL mapping)
    ├── loadSheets()       — load data Google Sheets
    ├── doSearch()         — orkestrasi pencarian
    ├── searchTavily()     — pencarian web AI
    ├── getGroqSummary()   — ringkasan AI
    ├── mergeResults()     — gabungkan semua sumber
    ├── renderResults()    — tampilkan kartu
    ├── openModal()        — detail alumni
    └── Helper functions
```

---

## ⚠️ Keterbatasan Teknis

Ini adalah bagian penting yang perlu dipahami. Beberapa fitur yang idealnya ada **tidak bisa diimplementasikan** bukan karena ketidakmampuan, melainkan karena **keterbatasan teknis yang memang ada di industri**.

### Kenapa PDDikti tidak bisa di-fetch langsung?

| Aspek | Penjelasan |
|---|---|
| Masalah | PDDikti menerapkan kebijakan CORS (Cross-Origin Resource Sharing) |
| Artinya | Server PDDikti menolak semua request yang datang dari domain lain selain situsnya sendiri |
| Efeknya | Browser langsung memblokir request sebelum data sempat diterima |
| Siapa yang mengalami ini? | Semua developer, bukan hanya proyek ini |
| Solusi idealnya | Backend server sebagai proxy (butuh hosting berbayar + backend) |
| Solusi yang diterapkan | Tombol redirect langsung ke PDDikti untuk verifikasi manual |

```
Tanpa backend:   Browser → ❌ PDDikti (CORS block)
Dengan backend:  Browser → ✅ Server kita → ✅ PDDikti → kembali ke browser
```

### Kenapa LinkedIn & Instagram tidak bisa di-scraping langsung?

| Platform | Alasan Teknis | Konsekuensi Jika Dilanggar |
|---|---|---|
| LinkedIn | Anti-bot detection, login wall, rate limiting | Banned IP, masalah hukum (Terms of Service) |
| Instagram | Sama seperti LinkedIn + token-based auth | Akun diblokir, potensi tuntutan hukum |
| Twitter/X | API berbayar sejak 2023 | Tidak bisa akses gratis |
| Facebook | Graph API terbatas, butuh app review | Akses sangat terbatas |

**Solusi yang diterapkan:** Menggunakan **Tavily API** sebagai perantara yang legal. Tavily memiliki crawler server-side yang beroperasi sesuai robots.txt dan Terms of Service tiap platform, kemudian mengembalikan hasilnya dalam format yang aman.

### Kenapa API key terlihat di source code?

| Kondisi | Penjelasan |
|---|---|
| Masalah | File `app.js` bisa dilihat siapapun via browser developer tools |
| Penyebab | Aplikasi ini murni client-side, tidak ada server yang menyembunyikan key |
| Risiko | API key bisa disalahgunakan oleh pihak lain |
| Solusi ideal | Backend proxy (Vercel/Netlify Functions) yang menyimpan key di server |
| Mitigasi untuk tugas ini | Gunakan free tier dengan limit rendah, repo GitHub dijadikan private |

### Ringkasan — Bisa vs Tidak Bisa

| Fitur | Status | Alasan |
|---|---|---|
| Cari dari Google Sheets | ✅ Bisa | Sheets API publik, tidak ada CORS block |
| Cari dari internet (Tavily) | ✅ Bisa | Via API legal yang memang dirancang untuk ini |
| AI summary (Groq) | ✅ Bisa | API mengizinkan akses langsung dari browser |
| Verifikasi PDDikti (tombol) | ✅ Bisa | Redirect ke situsnya langsung |
| Fetch data PDDikti langsung | ❌ Tidak bisa | CORS block dari server PDDikti |
| Scraping LinkedIn langsung | ❌ Tidak bisa | Anti-bot, login wall, TOS violation |
| Scraping Instagram langsung | ❌ Tidak bisa | Anti-bot, token auth, TOS violation |
| Sembunyikan API key | ❌ Tidak bisa (tanpa backend) | Client-side app, semua kode terbuka di browser |
| Jalan tanpa internet | ❌ Tidak bisa | API Tavily & Groq butuh koneksi |

---

## 🌐 Deployment GitHub Pages

### Repo Private + GitHub Pages

> Repo private **tetap bisa** di-deploy ke GitHub Pages dan URL-nya dapat diakses publik.

| Aspek | Private Repo | Public Repo |
|---|---|---|
| Source code bisa dilihat | ❌ Tidak | ✅ Ya |
| Website bisa diakses | ✅ Ya | ✅ Ya |
| API key aman | ✅ Ya (kode tersembunyi) | ❌ Tidak (semua orang bisa lihat) |
| Gratis | ✅ Ya | ✅ Ya |

### Langkah Deploy

```
1. Buat repository baru di GitHub
2. Upload ketiga file: index.html, style.css, app.js
3. Settings → Pages → Source: Deploy from branch
4. Branch: main → folder: / (root) → Save
5. Tunggu 1-2 menit
6. URL aktif: https://username.github.io/nama-repo/
```

> ⚠️ **Penting:** Jika repo dijadikan **Public**, hapus API key dari `app.js` sebelum upload. Simpan key hanya di file lokal yang tidak di-push ke GitHub.

---

## ❓ FAQ

**Q: Apakah web ini bisa jalan tanpa API key?**
Ya. Tanpa API key, web tetap berjalan menggunakan data demo (6 alumni bawaan) dan tombol PDDikti tetap berfungsi. Fitur pencarian internet dan AI summary tidak aktif.

**Q: Berapa data alumni yang bisa ditampung Google Sheets?**
Sheets API dapat menangani ratusan ribu baris. Proyek ini sudah diuji untuk dataset 140.000+ alumni.

**Q: Apakah butuh kartu kredit untuk daftar Tavily dan Groq?**
Tidak. Keduanya menawarkan free tier tanpa kartu kredit.

**Q: Kenapa web saya tidak menampilkan data dari Sheets?**
Pastikan: (1) Sheet ID sudah benar, (2) Google Sheets sudah di-set "Anyone with link can view", (3) Tidak ada typo di nama kolom di variabel `COL`.

**Q: Apakah bisa dijalankan offline?**
Tidak sepenuhnya. Tampilan dasar dan data demo bisa muncul, tapi fitur Tavily, Groq, dan Google Sheets butuh koneksi internet.

---

## 👨‍💻 Dibuat oleh

**[Nama Mahasiswa]** — [NIM]
Program Studi [Nama Prodi], [Nama Universitas]
Tugas Mata Kuliah Pemrograman Web — 2025

---

> *"Keterbatasan bukan berarti tidak mampu — melainkan memahami batas teknis dan mencari solusi terbaik dalam kondisi yang ada."*
