# Dashboard monitoring thesis

Gantt interaktif. Data tersimpan di Google Sheets; `index.html` dapat di-host di GitHub Pages.

## 1. Spreadsheet
1. Unggah file Excel ke Google Drive, buka, lalu **File > Simpan sebagai Google Spreadsheet**.
2. **Ekstensi > Apps Script**, tempel isi `apps-script/Code.gs`, simpan.
3. **Project Settings > Script Properties**: tambah `TOKEN` berisi kata sandi panjang.
4. **Deploy > New deployment > Web app**. Execute as: *Me*. Who has access: *Anyone*. Salin URL `/exec`.

## 2. GitHub
1. Buat repository baru, **Add file > Upload files**: `index.html`, `README.md`, folder `apps-script`.
2. **Settings > Pages > Deploy from a branch > main / (root)**.
3. Buka alamat Pages, klik **Atur koneksi**, isi URL dan token (sekali per perangkat).

Jangan unggah file Excel atau token ke repository.

## Catatan
- Spreadsheet Google menjadi data utama. Untuk .xlsx: **File > Download > Microsoft Excel**.
- Dashboard memuat ulang tiap 60 detik.
- Status dan laporan ditulis ke sheet `Gantt` (kolom F, Y, Z, AA); riwayat ada di `Log Laporan`.
- Jangan sisipkan atau pindahkan kolom di sheet `Gantt`.
- Setelah mengubah `Code.gs`: Deploy > Manage deployments > Edit > New version.
