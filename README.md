# Urus Kelas: Portal Ejen

Laman web dan PWA untuk mengurus ejen yang menjual kod pendaftaran app guru.

## Aliran
1. Orang langgan jadi ejen (bulanan/tahunan) dan dapat ID ejen sendiri (contoh `EJ1234`).
2. Ejen log masuk, lihat senarai app dengan **harga ejen** dan **harga cadangan jualan**, dan boleh tetapkan harga jualan sendiri (tidak boleh bawah harga ejen).
3. Ejen kongsi pautan promosi (kedai sendiri atau setiap app) ke WhatsApp, Telegram, Facebook.
4. Pembeli tekan **Beli**, bayar, dan **kod pendaftaran dijana automatik** (contoh `EDU-AB12-CD34-EF56`). Jualan dan untung direkod untuk ejen.
5. Admin urus app dan harga, ejen (gantung/aktifkan), jualan dan kod, dan yuran ejen.

## Status: demo
- Satu fail `index.html` sahaja (HTML, CSS dan JavaScript biasa, tanpa React). Dihoskan dengan GitHub Pages.
- Data disimpan dalam pelayar (localStorage). Bayaran FPX adalah simulasi.
- Kata laluan admin demo: `admin123`.
- Nama app dan harga dalam fungsi `seed()` adalah contoh.

## Fail
```
index.html      seluruh laman (laman utama, daftar, dashboard ejen, kedai, beli, admin)
manifest.json   tetapan PWA (pasang di telefon)
sw.js           service worker (boleh buka tanpa internet)
icon.svg        ikon app
tests/e2e.js    ujian automatik aliran penuh
```

## Ujian
```
npm install
npm test
```
