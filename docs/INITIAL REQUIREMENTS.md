# 1\. Abstract

Dokumen ini menjelaskan rencana pengembangan sistem untuk mengelola data mitra kerja sama, dokumen MoU, kegiatan turunan kerja sama, mahasiswa asing, pengumuman publik, serta dashboard dan laporan. Tujuan sistem adalah untuk merapikan proses administrasi, mempermudah audit, memperjelas status kerja sama, dan menyediakan akses informasi yang cepat baik untuk pihak internal maupun publik.

# 2\. Scope

Ruang lingkup sistem mencakup empat area operasional utama:

1. Manajemen data mitra kerja sama.  
2. Manajemen MoU dan kegiatan turunannya.  
3. Manajemen student mobility (definisi detail menunggu konfirmas, dapat mencakup mahasiswa asing, mahasiswa exchange, visiting students, dan jenis mobilitas lain).  
4. Content Management System (CMS) untuk pengumuman dan halaman publik terkait kerja sama.

**Termasuk juga penyediaan fitur dashboard dan laporan untuk kebutuhan akreditasi dan kebutuhan internal kampus.**

# 3\. Main Features

Fitur-fitur yang ada dalam aplikasi yang akan dibangun nantinya.

## 3.1 Partner Management

Modul ini mencakup:

1. Penyimpanan data lengkap mitra: nama institusi, kategori (kampus, perusahaan, pemerintah, NGO), negara, alamat, website resmi, serta kontak utama.  
2. Klasifikasi mitra berdasarkan jenis dan sektor kerja sama.  
3. Relasi antara mitra dan MoU yang terkait.  
4. Fitur pencarian dan filter berdasarkan kategori, negara, atau sektor kerja sama.

## 3.2 MoU Management

Modul ini mencakup:

1. Input data MoU secara terstruktur: nomor dokumen, judul, jenis MoU (MoU, MoA, IA, PKS), negara mitra, ruang lingkup kerja sama, sektor, periode berlaku, unit penanggung jawab, pihak penandatangan, dan lampiran dokumen.  
2. Status MoU: Aktif, Akan Berakhir, Berakhir, atau Draft.  
3. Penanda MoU yang mendekati masa berakhir melalui tampilan dashboard.  
4. Pengelolaan kegiatan turunan seperti student exchange, joint research, guest lecture, internship, dan bentuk aktivitas kerja sama lain.  
5. Pencarian dan filter berdasarkan sektor, negara, unit, jenis dokumen, atau status.

## 3.3 Manajemen Mahasiswa Asing (Student Mobility)

**Catatan: “Mahasiswa Asing” masih perlu definisi final.**

Modul ini mencakup:

1. Data identitas mahasiswa: nama, negara asal (jika relevan), kontak, dan data administratif dasar.  
2. Data akademik: fakultas, program studi, periode studi, dan status keaktifan.  
3. Dokumen administratif internal seperti surat penerimaan, formulir internal, atau dokumen pendukung lain.  
4. Relasi mahasiswa dengan MoU atau program tertentu.  
5. Fitur pencarian dan filter berdasarkan negara, program studi, atau lainnya.

Modul ini mencakup pengurusan pengajuan visa bagi mahasiswa asing, namun tidak mencakup izin tinggal atau proses administratif pemerintah lainnya.

## 3.4 Content Management System (CMS)

Modul CMS menyediakan:

1. Pengelolaan pengumuman terkait kerja sama, program internasional, beasiswa, dan kegiatan kampus.  
2. Halaman publik yang menampilkan **semua MoU, terutama untuk data mahasiswa.**  
3. Filter publik berdasarkan negara, sektor kerja sama, jenis mitra, atau kategori pengumuman.  
4. Opsi tampilan bilingual (Indonesia dan Inggris) jika dibutuhkan.

## 3.5 Dashboard and Reporting

Fitur ini menyediakan:

1. Statistik MoU berdasarkan negara, sektor, dan unit penanggung jawab **(statistik pertahun juga)**.  
2. Daftar MoU yang akan berakhir dalam periode tertentu.  
3. Daftar mahasiswa asing berdasarkan negara asal atau program studi.  
4. Ekspor laporan ke Excel atau CSV.

# 4\. Roles

Sistem menggunakan empat peran internal dan satu akses publik:

1. **Admin**  
   Akses penuh ke seluruh modul, termasuk manajemen pengguna dan konfigurasi sistem.  
     
2. **Moderator**  
   Bertanggung jawab melakukan input, update, dan delete terhadap data mitra, MoU, kegiatan turunan, student mobility, dan pengumuman.  
     
3. **Internal Viewer**  
   Hanya dapat melihat data, laporan, dan dashboard. Digunakan oleh pimpinan atau pejabat internal.  
     
4. **Requestor**  
   Pengguna internal yang dapat mengajukan MoU atau permohonan kerja sama, serta memonitor status pengajuannya.  
     
5. **Public Viewer**  
   Tidak login. Hanya dapat melihat halaman publik yang disediakan oleh CMS.

# 5\. Open Questions

## 5.1 MoU Submission Workflow

1. Apakah mahasiswa diperbolehkan mengajukan MoU. boleh  
2. Apakah dosen atau fakultas dapat mengajukan MoU. boleh  
3. Apakah perlu login untuk mengajukan MoU  
4. Bagaimana tahapan approval: pengajuan, review admin, revisi, persetujuan akhir.  
5. Apakah perlu menyimpan riwayat lengkap proses approval.  
6. Apakah requestor (peminta) harus mengunggah dokumen pendukung.  
7. Apakah requestor (peminta) boleh melihat status secara real-time.  
8. Apakah notifikasi otomatis perlu dikirim ketika ada pembaruan status.

## 5.2 Role Permissions

1. Apakah diperlukan audit log untuk setiap perubahan data. **log opsional, nice to have feature.**

## 5.3 Mahasiwa Asing Workflow

1. Siapa yang menginput data: IO, fakultas, atau pihak lain.  
2. Apakah mahasiswa perlu akun login. \- perlu, dengan id email mereka **(@utdi.ac.id atau @students.utdi.ac.id)**  
3. Dokumen apa saja yang wajib diupload. Dokumen yang wajib diunggah adalah: **Nama Lengkap (Sesuai Paspor), Nomor Paspor, Email, Nomer HP, Alamat Tempat Tinggal (Desa, Nomor, District, Kota, Kodepos), Dokumen Passpor (PDF), Dokumen ID (KTP), Surat Keterangan Kesehatan, LoA Letter of Acceptance (Surat Diterima Sebagai Mahasiswa UTDI), Ijasah SMA, Surat pernyataan pembiayaan di UTDI, Foto Terbaru, dan Rekening Koran Bank.**  
4. Apakah mahasiswa perlu melihat status administrasi tertentu. \- perlu, untuk mengetahui data yg diupload benar atau salah.  
5. Aturan format dan ukuran file dokumen. pdf/jpg size under 10mb

## 5.4 Public Portal Visibility

1. MoU mana saja yang boleh ditampilkan di portal publik.  
2. Apakah kegiatan turunan juga ditampilkan.  
3. Apakah diperlukan mode bilingual.  
4. Jenis pengumuman apa saja yang boleh tampil untuk publik.

## 5.5 System Integration

1. Apakah sistem perlu integrasi dengan SIAKAD.  
2. Apakah sistem perlu menggunakan SSO kampus. **Ya, menggunakan akun Gmail kampus (@utdi.ac.id atau @students.utdi.ac.id)**  
3. Apakah data mahasiswa asing perlu sinkronisasi dari sistem lain.  
4. Apakah data MoU dan mitra lama perlu diimport dari file atau sistem sebelumnya.  
5. Bagaimana kebijakan terkait deployment website

## 5.6 Data Security Requirements

1. Kebijakan kampus terkait penyimpanan dan akses dokumen sensitif.  
2. Dokumen apa saja yang perlu dienkripsi.  
3. Kebijakan backup rutin dan retensi data.