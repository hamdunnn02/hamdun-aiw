# HAMDUN AI

Starter website AI dengan brand sendiri, menggunakan Node.js, Express, dan OpenAI Responses API.

## Persyaratan
- Node.js 20 atau lebih baru
- API key OpenAI dan akses API yang aktif

## Menjalankan di komputer
1. Ekstrak folder proyek.
2. Buka terminal di folder `nova-ai`.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `OPENAI_API_KEY` di `.env`. Jangan bagikan file `.env`.
6. Jalankan `npm run dev`.
7. Buka `http://localhost:3000`.

Jika model default tidak tersedia untuk akun API kamu, ubah `OPENAI_MODEL` di `.env` ke model yang tersedia di akunmu.

## Catatan keamanan
- API key hanya dibaca oleh server melalui environment variable.
- Jangan menaruh API key di `public/` atau kode frontend.
- Sebelum dipublikasikan, tambahkan autentikasi, rate limiting, batas penggunaan, dan pemantauan biaya.
- Riwayat percakapan demo disimpan di localStorage browser, bukan database atau akun cloud.
- Ini starter project, belum dilengkapi sistem akun pengguna atau penyimpanan cloud.

## Teknologi
- Express
- OpenAI JavaScript SDK
- Responses API
- HTML, CSS, JavaScript

## Catatan untuk peluncuran publik
- Endpoint API memiliki pembatasan sederhana 20 permintaan per 15 menit per alamat IP pada satu instance.
- Sebelum menerima trafik besar, tambahkan autentikasi, penyimpanan database, proteksi bot, monitoring biaya, dan pembatasan penggunaan per akun.
- Batas permintaan dalam memori dapat direset ketika server restart dan tidak menggantikan proteksi tingkat produksi.
- Atur batas pengeluaran/notifikasi di dashboard OpenAI API sebelum membagikan link publik.
