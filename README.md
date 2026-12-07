# Urus Kelas: Portal Ejen

Laman web dan PWA untuk mengurus ejen yang menjual kod pendaftaran app guru.

## Aliran
1. Orang langgan jadi ejen (bulanan/tahunan) dan dapat ID ejen sendiri (contoh `EJ1234`).
2. Ejen log masuk, lihat senarai app dengan **harga ejen** dan **harga cadangan jualan**, dan boleh tetapkan harga jualan sendiri (tidak boleh bawah harga ejen).
3. Ejen kongsi pautan promosi (kedai sendiri atau setiap app) ke WhatsApp, Telegram, Facebook.
4. Pembeli tekan **Beli**, bayar, dan **kod pendaftaran dijana automatik** (contoh `EDU-AB12-CD34-EF56`). Jualan dan untung direkod untuk ejen.
5. Admin urus app dan harga, ejen (gantung/aktifkan), jualan dan kod, dan yuran ejen.

## Status: demo
- Data disimpan dalam pelayar (localStorage) melalui `src/db.js`. Akan ditukar ke Supabase.
- Bayaran FPX adalah simulasi (`Payment` dalam `src/ui.jsx`). Akan ditukar ke ToyyibPay/Billplz.
- Kata laluan admin demo: `admin123`.
- Nama app dan harga dalam `src/logic.js` (`seed`) adalah contoh.

## Struktur
```
src/logic.js     logik tulen (kod, harga, untung, tarikh) - diuji
src/db.js        baca/tulis data
src/ui.jsx       komponen kongsi (modal, bayaran, sidebar)
src/pages/       satu fail untuk setiap halaman
public/          manifest PWA, ikon, service worker
tests/           ujian unit dan E2E
```

## Arahan
```
npm install
npm run dev        # jalankan di komputer
npm run build      # bina ke folder dist
npm test           # ujian unit
npm run test:e2e   # ujian hujung-ke-hujung (selepas build)
```

## Netlify
Build command `npm run build`, publish directory `dist` (sudah ditetapkan dalam `netlify.toml`).
