# Surat Menyurat

Blangko surat resmi Indonesia: pilih blangko, isi bidangnya, lihat pratinjau yang mengikuti setiap
ketikan, lalu simpan atau ekspor sebagai PDF.

![Beranda Surat Menyurat, kepala surat dan amplop dengan prangko](/readme/hero.png)

## Yang bisa dilakukan

- Delapan blangko: surat kuasa, pernyataan, keterangan kerja, pengunduran diri, permohonan,
  perjanjian sewa, lamaran kerja, dan izin.
- Pratinjau surat di sebelah formulir pada layar lebar, dan lewat tab Formulir/Pratinjau di ponsel.
- Nomor surat dibuat otomatis dari jenis surat, bulan Romawi, dan tahun bila dibiarkan kosong.
- Arsip di peramban: lihat, ubah, duplikat, atau hapus surat yang sudah disimpan.
- Ekspor PDF A4, salin teks surat ke papan klip, dan cetak langsung dari halaman surat.

Data surat disimpan di `localStorage` peramban ini. Tidak ada akun, tidak ada server, dan arsip tidak
ikut pindah ke peramban lain.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Untuk versi produksi: `npm run build` lalu `npm start`.

## Isi repo

- `src/app` — beranda, arsip (`/saved`), pengisi blangko (`/builder/[id]`), dan halaman surat
  (`/view/[id]`).
- `src/components/letter-sheet.tsx` — satu komponen surat yang dipakai pratinjau dan halaman surat,
  jadi keduanya selalu sama.
- `src/lib/templates.ts` — daftar blangko dan bidangnya. `letter.ts` menyusun isi surat, `store.ts`
  menyimpan arsip.

## Catatan

PDF diekspor dengan jsPDF memakai huruf bawaan PDF (Times), bukan huruf layar, supaya berkasnya tetap
ringan dan teksnya bisa dicari. Hasil cetak bisa sedikit berbeda dari pratinjau. Surat yang dihasilkan
bukan nasihat hukum; periksa ulang isinya sebelum dikirim.
