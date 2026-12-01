# SchoolServe — Smart School Administration, E-Surat & Digital Service Management

Platform digitalisasi tata kelola administrasi dan persuratan resmi sekolah Indonesia berstandar SPBE dan UU Pelindungan Data Pribadi (UU PDP).

---

## 🚀 Fitur Utama

1. **6 Peran Pengguna (RBAC Terintegrasi):**
   - **ADMIN**: Pengelolaan user, master data sekolah, nomor surat, format klasifikasi, template dinamis, audit log.
   - **KEPALA_SEKOLAH**: Dashboard eksekutif, inbox persetujuan tanda tangan elektronik resmi, lembar disposisi pimpinan, pengawasan SLA.
   - **PETUGAS_TU**: Antrean verifikasi berkas permohonan, verifikasi kelengkapan Dapodik, permintaan perbaikan/revisi, penerbitan nomor surat resmi, buku agenda.
   - **GURU**: Validasi rekomendasi siswa, persetujuan dispensasi/izin lomba, surat perintah tugas (SPT).
   - **SISWA**: Pengajuan e-surat aktif (Surat Keterangan Aktif, Izin/Dispensasi, Rekomendasi Beasiswa/SNBP), pelacakan tiket, perbaikan berkas, unduh surat final.
   - **ALUMNI**: Portal legalisir online fotokopi ijazah/SKHUN, surat keterangan pengganti ijazah hilang/rusak, pelacakan tiket & arsip digital.

2. **Digital Service Desk & 7-Stage Process:**
   - `DRAFT` → `SUBMITTED` → `UNDER_REVIEW` → `NEEDS_REVISION` → `VERIFIED` → `PENDING_APPROVAL` → `APPROVED` → `ISSUED` → `COMPLETED`
   - Setiap permohonan memiliki satu nomor tiket unik (`TKT-YYYYMM-XXXX`) dengan tenggat waktu SLA otomatis.

3. **Smart E-Surat Generator & QR Verification:**
   - Pembuatan surat PDF resmi (`jsPDF`) lengkap dengan Kop Surat resmi Dinas Pendidikan, nomor dinamis, pembuka, data siswa/alumni, stempel dinas digital, tanda tangan elektronik BSrE representation, dan footer verifikasi QR Code.
   - Portal publik verifikasi token keaslian surat tanpa mengekspos data pribadi rahasia.

4. **Persuratan Internal & Disposisi:**
   - Pencatatan Surat Masuk instansi luar.
   - Pembuatan Lembar Disposisi Kepala Sekolah dengan instruksi, batas waktu, dan tindak lanjut staf.
   - Buku Agenda Surat Keluar.

5. **Laporan & Analitik SLA:**
   - Metrik kepatuhan SLA %, rata-rata durasi penyelesaian, grafik volume bulanan, rasio revisi berkas, ekspor CSV dan cetak laporan.

---

## 🛠️ Panduan Instalasi di Windows (Docker Desktop + WSL2)

### 1. Prasyarat Sistem
- Windows 10 (Build 19041+) atau Windows 11 64-bit.
- Docker Desktop for Windows terbaru.
- Windows Subsystem for Linux 2 (WSL2) aktif.

### 2. Mengaktifkan WSL2
Buka **PowerShell sebagai Administrator** dan jalankan:
```powershell
wsl --install
```
*Restart komputer jika diminta oleh Windows.*

Pastikan pada pengaturan **Docker Desktop** -> **Settings** -> **General**, opsi **"Use the WSL 2 based engine"** dicentang.

### 3. Clone Repositori & Persiapan Environment
Buka terminal WSL2 (Ubuntu) atau PowerShell:
```bash
git clone https://github.com/schoolserve/schoolserve.git
cd schoolserve

# Salin konfigurasi environment
cp .env.example .env
```

### 4. Menjalankan Docker Compose
Jalankan perintah berikut untuk mengompilasi dan menjalankan seluruh kontainer di latar belakang:
```bash
docker compose up --build -d
```

### 5. Memeriksa Status Kontainer
```bash
docker compose ps
```
Pastikan seluruh layanan (`postgres`, `redis`, `backend`, `frontend`) berstatus `Up` / `healthy`.

Melihat log server:
```bash
docker compose logs -f backend
```

---

## 🌐 Alamat Akses Layanan

- **Portal Web Utama**: [http://localhost:3000](http://localhost:3000)
- **REST API Backend**: [http://localhost:8080/api/v1](http://localhost:8080/api/v1)
- **Health Check Endpoint**: [http://localhost:8080/health](http://localhost:8080/health)

---

## 👥 Akun Demo Bawaan (Seed Development)

| Role | Nama Pengguna | Email Login | Password Default |
|---|---|---|---|
| **ADMIN** | Dian Anggraini, S.Kom | `admin@sman1nusantara.sch.id` | `Admin@2026` |
| **KEPALA_SEKOLAH** | Drs. H. Bambang Sudarsono, M.Pd | `kepsek@sman1nusantara.sch.id` | `Kepsek@2026` |
| **PETUGAS_TU** | Siti Rahmawati, S.AP | `tatausaha@sman1nusantara.sch.id` | `PetugasTU@2026` |
| **GURU** | Budi Prasetyo, S.Pd | `budi.prasetyo@sman1nusantara.sch.id` | `Guru@2026` |
| **SISWA** | Ahmad Fadhil Pratama | `ahmad.fadhil@siswa.sman1nusantara.sch.id` | `Siswa@2026` |
| **ALUMNI** | Rian Maulana, S.T. | `rian.maulana.alumni@gmail.com` | `Alumni@2026` |

*Catatan: Pada web portal SchoolServe telah disediakan **Simulasi Multi-Role Cepat** pada header kanan atas untuk beralih peran hanya dengan 1 klik tanpa logout berulang kali.*

---

## 🗄️ Manajemen Database PostgreSQL

- **Backup Database**:
  ```bash
  docker compose exec postgres pg_dump -U schoolserve_user schoolserve_db > backup_schoolserve.sql
  ```

- **Restore Database**:
  ```bash
  docker compose exec -T postgres psql -U schoolserve_user -d schoolserve_db < backup_schoolserve.sql
  ```

- **Reset Database Bersih**:
  ```bash
  docker compose down -v
  docker compose up --build -d
  ```

---

## 📋 Pengujian Alur Kerja End-to-End

1. **Pengajuan Siswa**: Beralih ke peran **SISWA**, masuk ke **Ajukan Permohonan** -> Pilih *Surat Keterangan Siswa Aktif* -> Isi formulir -> Unggah berkas -> Kirim -> Nomor tiket dibuat.
2. **Pemeriksaan TU**: Beralih ke peran **PETUGAS_TU**, buka **Antrean Verifikasi TU** -> Periksa dokumen -> Klik *Verifikasi Berkas Sah* -> Klik *Ajukan Tanda Tangan Kepsek*.
3. **Persetujuan Kepsek**: Beralih ke peran **KEPALA_SEKOLAH**, buka **Inbox Persetujuan** -> Tinjau naskah -> Klik *Setujui & TTD*.
4. **Penerbitan Nomor Surat**: Beralih ke **PETUGAS_TU**, klik *Terbitkan Nomor Surat Resmi & Token QR*.
5. **Unduh E-Surat**: Beralih kembali ke **SISWA**, buka tiket -> Klik *Unduh E-Surat PDF Resmi*.
6. **Verifikasi Keabsahan**: Buka tombol *Verifikasi Surat* di header -> Masukkan token -> Konfirmasi status dokumen sah ber-QR!
