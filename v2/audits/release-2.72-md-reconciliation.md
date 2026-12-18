# Release 2.72: rekonsiliasi Markdown → JSON tanpa narasi berulang

Sumber kanonis: `v2/sources/itinerary-original.md`. Baseline internal: release 2.71.

## Aturan kepemilikan narasi

- `day.narrative.records`: **hanya** konteks bersama seluruh hari yang belum terwakili pada narasi destinasi.
- `groups[].narrative.records`: alternatif POI dan panduan yang memang berlaku untuk beberapa destinasi dalam sesi.
- `activities[].narrative.records`: penjelasan, foto dan tautan unik suatu destinasi tetap melekat pada destinasinya.
- Record dipindahkan dan bukan disalin. Paragraf baru dicek terhadap semua paragraf hari terkait untuk menghindari pengulangan persis.
- `groups[].checklist.items` merujuk ke `tasks[].editorialNotes[noteIndex]`, sehingga sumber teks checklist hanya satu. Tampilan task menyembunyikan catatan yang sudah diklaim checklist group.

## Pemetaan sumber

Markdown asli menempatkan Ginza pada Day 03 (15 Juli) dan Fuji pada Day 04 (16 Juli). Itinerary aktif **sengaja menukar dua sesi itu**: Fuji pada Day 03 dan Ginza pada Day 04. Rekonsiliasi tidak mengubah tanggal, jam, atau harga perjalanan aktif. Judul harian kini mengikuti judul sumber destinasi yang relevan, bukan angka hari asal yang sudah ditukar.

Hari 01 memulihkan `Our adventure begins!`, Day 04 memulihkan `Kyoto atmosphere, Ginza shopping & Tokyo by night`, dan Day 08 memulihkan `Home sweet home ❤️`.

## Perubahan tepat sasaran

| Area | Tindakan | Tanpa duplikasi |
| --- | --- | --- |
| Shibuya | 2 POI alternatif SHIBUYA109/MIYASHITA PARK dipindahkan dari PARCO ke group; 5 record panduan Vina dipindahkan dari Matsumoto Kiyoshi | Semua record sumber dipindahkan, bukan disalin |
| Asakusa | Dua paragraf Azumabashi/Sumida River dipindahkan ke group sebagai opsi | Narasi foto khusus Kaminarimon dan tautannya tetap di kartunya |
| Fuji | Kawaguchiko/Oishi Park tetap referensi historis, ditambah detail Red Line sekitar 27 menit yang hanya berlaku sebagai acuan rencana awal | Tidak ada aktivitas atau biaya baru |
| Hie Shrine | Imperial Palace ditandai sebagai opsi yang tidak dijadwalkan | Tidak dibuat kartu kunjungan otomatis |
| Yukata | Anggaran per orang ¥3.300–4.500 dipulihkan di kartu rental, sedangkan total 3 orang tetap menjadi sumber biaya timeline | Anggaran individual disebut sekali |
| Customs Vina | Checklist 6 poin disusun lewat referensi note task, bisa dicentang dan tersimpan | Tidak ada teks checklist salinan di JSON |
| Singapura | Durasi transit 21 jam 35 menit dan ringkasan historis S$287–492 dipulihkan dengan label konteks | Total historis jelas bukan biaya tambahan |
| Foto | Kredit foto dan tautan sumber ditampilkan pada narasi dan foto terkait | Nama berkas arsip atribusi tidak diulang di tiap caption |

## Validasi terhadap rilis 2.71

- 8 hari, 34 group, 113 aktivitas.
- **376/376 task asli identik**, tanpa penghapusan/duplikasi.
- **531/531 penempatan foto identik**, termasuk semua kredit dan sumber.
- **262/262 blok nonfoto lama dipertahankan**, ditambah 7 blok baru untuk konteks unik sumber MD.
- Tidak ditemukan paragraf narasi yang **identik secara tekstual** berulang pada hari yang sama. Ini bukan pembuktian penuh deduplikasi semantik untuk seluruh kalimat.
- Akses ke atribusi foto, checklist yang memiliki progres tersimpan, dan status alternatif/historis ditangani oleh renderer; validasi browser visual terpisah.

## Pengaman otomatis

`node v2/tests/verify-no-loss.mjs` mempertahankan baseline konten dan validasi scheduler. `node v2/tests/verify-md-coverage.mjs` memeriksa judul sumber, semua heading sesi, POI pilihan, rincian uang, penempatan narasi group, daftar tax-free, dan deduplikasi paragraf. Keduanya dijalankan oleh workflow `.github/workflows/v2-integrity.yml`.

### Yang belum diverifikasi

Ketersediaan URL foto eksternal, akurasi jadwal/tarif aktual tahun 2027, dan pemeriksaan visual pixel-by-pixel tidak dicakup oleh audit ini.
