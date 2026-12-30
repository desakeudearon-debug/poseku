# PoseKu

Galeri ide pose untuk fotografer. Data tersimpan di perangkat (offline).

## Struktur
- `www/index.html` tampilan, `www/style.css` desain, `www/app.js` fungsi
- `android/` proyek Android (untuk membuat APK)

## Coba di Visual Studio Code
1. Pasang Node.js 22 atau lebih baru.
2. Ekstrak ZIP, lalu di VS Code pilih **File > Open Folder** dan buka `poseku-app`.
3. Buka **Terminal > New Terminal**, jalankan:

       npm install
       npm start

4. Buka alamat yang muncul di terminal dengan browser.

## Buat APK (Android Studio)
1. Pasang Android Studio versi terbaru dan selesaikan penyiapan SDK.
2. Di terminal VS Code jalankan `npm run android`.
3. Tunggu "Gradle sync" selesai.
4. Pilih menu **Build > Generate App Bundles or APKs > Generate APKs**.
5. Hasilnya ada di `android/app/build/outputs/apk/debug/app-debug.apk`.

## Buat APK tanpa Android Studio (GitHub)
1. Buat repository baru di GitHub, lalu upload isi folder `poseku-app`
   (termasuk folder `.github`, tanpa `node_modules`).
2. Buka tab **Actions > Buat APK** dan tunggu sampai selesai.
3. Unduh **PoseKu-apk** di bagian *Artifacts*.

## Setelah mengubah kode di `www/`
Jalankan `npm run sync`, lalu buat APK lagi.

## Catatan
- APK ini versi *debug*: bisa dipasang sendiri untuk uji coba, belum untuk Play Store.
- Login tersimpan lokal di HP, belum ada server. Menghapus aplikasi akan menghapus foto di dalamnya.
