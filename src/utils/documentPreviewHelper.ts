/**
 * Document Preview Helper
 * Generates realistic visual mock previews for school administrative attachments
 * (Kartu Pelajar, Kartu Keluarga, Ijazah, KTP, Surat Undangan, Rapor)
 * or returns uploaded image/pdf data URLs.
 */

export interface DocumentPreviewContent {
  title: string;
  category: string;
  issuer: string;
  number?: string;
  holderName: string;
  details: { label: string; value: string }[];
  sealText?: string;
  notes?: string;
}

export function getDocumentPreviewDetails(fileName: string, reqName?: string, applicantName = 'Ahmad Fadhil Pratama'): DocumentPreviewContent {
  const lower = (fileName + ' ' + (reqName || '')).toLowerCase();

  if (lower.includes('kartu_pelajar') || lower.includes('pelajar') || lower.includes('siswa')) {
    return {
      title: 'KARTU TANDA SISWA (KTS)',
      category: 'Identitas Pelajar',
      issuer: 'SMKN 46 JAKARTA',
      number: 'KTS-2024-XII-0482',
      holderName: applicantName,
      details: [
        { label: 'NISN', value: '0068123984' },
        { label: 'NIS', value: '232410042' },
        { label: 'Kelas / Jurusan', value: 'XII RPL 1' },
        { label: 'Tempat, Tgl Lahir', value: 'Jakarta, 14 Mei 2008' },
        { label: 'Jenis Kelamin', value: 'Laki-laki' },
        { label: 'Alamat', value: 'Jl. Percetakan Negara No. 12, Jakarta Pusat' },
        { label: 'Masa Berlaku', value: 'Sampai dengan Lulus (Juli 2027)' },
      ],
      sealText: 'TERVERIFIKASI DAPODIK KEMENDIKBUD',
      notes: 'Dokumen asli terdaftar di database kesiswaan SMKN 46 Jakarta.',
    };
  }

  if (lower.includes('kartu_keluarga') || lower.includes('kk')) {
    return {
      title: 'KARTU KELUARGA (SALINAN DIGITAL)',
      category: 'Kependudukan & Catatan Sipil',
      issuer: 'DINAS KEPENDUDUKAN DAN PENCATATAN SIPIL PROV. DKI JAKARTA',
      number: 'No. KK: 3171041405080009',
      holderName: 'Kepala Keluarga: PRATAMA SUDRAJAT',
      details: [
        { label: 'Kepala Keluarga', value: 'Pratama Sudrajat' },
        { label: 'Nama Anak (Pemohon)', value: applicantName },
        { label: 'NIK Pemohon', value: '3171041405080002' },
        { label: 'Hubungan Keluarga', value: 'Anak Kandung' },
        { label: 'Nama Ibu Kandung', value: 'Siti Nurhaliza' },
        { label: 'Alamat KK', value: 'Kel. Gambir, Kec. Gambir, Jakarta Pusat' },
        { label: 'Status Dokumen', value: 'TTE Dukcapil Valid (Sertifikat BSrE)' },
      ],
      sealText: 'DUKCAPIL DKI JAKARTA - TTE RESMI',
      notes: 'Data keluarga telah dicocokkan dengan Buku Induk Sekolah.',
    };
  }

  if (lower.includes('ijazah')) {
    return {
      title: 'IJAZAH SEKOLAH MENENGAH ATAS',
      category: 'Dokumen Kelulusan',
      issuer: 'KEMENTERIAN PENDIDIKAN, KEBUDAYAAN, RISET, DAN TEKNOLOGI',
      number: 'No. Seri: DN-01/M-SMA/23/008819',
      holderName: applicantName,
      details: [
        { label: 'Nama Pemilik', value: applicantName },
        { label: 'Tempat, Tanggal Lahir', value: 'Jakarta, 22 Agustus 2005' },
        { label: 'Nama Orang Tua/Wali', value: 'Maulana Yusuf' },
        { label: 'Nomor Induk Siswa Nasional', value: '0038921470' },
        { label: 'Sekolah Asal', value: 'SMKN 46 Jakarta' },
        { label: 'Program Keahlian', value: 'Teknik Komputer & Jaringan / Rekayasa Perangkat Lunak' },
        { label: 'Tahun Kelulusan', value: 'Tahun Pelajaran 2022/2023' },
        { label: 'Rata-Rata Nilai Ijazah', value: '91.85 (Sangat Baik)' },
      ],
      sealText: 'CAP BASAH & TTE KEPALA SEKOLAH SAH',
      notes: 'Salinan digital telah dicocokkan dengan Buku Induk Kelulusan Angkatan 38.',
    };
  }

  if (lower.includes('ktp')) {
    return {
      title: 'KARTU TANDA PENDUDUK ELEKTRONIK (KTP-EL)',
      category: 'Identitas Kependudukan',
      issuer: 'REPUBLIK INDONESIA - PROVINSI DKI JAKARTA',
      number: 'NIK: 3171022208050007',
      holderName: applicantName,
      details: [
        { label: 'NIK', value: '3171022208050007' },
        { label: 'Nama Lengkap', value: applicantName },
        { label: 'Tempat/Tgl Lahir', value: 'Jakarta, 22-08-2005' },
        { label: 'Jenis Kelamin', value: 'Laki-laki' },
        { label: 'Alamat', value: 'Jl. Salemba Tengah No. 44, RT 05/RW 03' },
        { label: 'Agama', value: 'Islam' },
        { label: 'Status Perkawinan', value: 'Belum Kawin' },
        { label: 'Pekerjaan', value: 'Pelajar / Mahasiswa' },
        { label: 'Kewarganegaraan', value: 'WNI' },
        { label: 'Berlaku Hingga', value: 'SEUMUR HIDUP' },
      ],
      sealText: 'KEMENDAGRI DITJEN DUKCAPIL',
      notes: 'Identitas alumni terverifikasi sesuai data alumni resmi.',
    };
  }

  if (lower.includes('undangan') || lower.includes('osn') || lower.includes('panitia')) {
    return {
      title: 'SURAT UNDANGAN SELEKSI & KEJUARAAN RESMI',
      category: 'Surat Dinas Keluar Panitia',
      issuer: 'BALAI PENGEMBANGAN TALENTA INDONESIA (BPTI) KEMENDIKBUDRISTEK',
      number: 'Nomor: 0842/BPTI.1/PN.01/2026',
      holderName: 'Ditujukan Kepada: Kepala SMKN 46 Jakarta',
      details: [
        { label: 'Perihal', value: 'Pemanggilan Peserta Olimpiade Sains & Kejuruan LKS Tingkat Kota/Provinsi' },
        { label: 'Nama Siswa Terpilih', value: applicantName },
        { label: 'Bidang Lomba', value: 'Web Technologies & Cloud Computing' },
        { label: 'Waktu Pelaksanaan', value: '15 s.d. 17 Oktober 2026 (Pukul 08.00 - 16.00 WIB)' },
        { label: 'Tempat Kegiatan', value: 'Gedung Balai Penjaminan Mutu Pendidikan (BPMP) DKI Jakarta' },
        { label: 'Sifat Surat', value: 'Sangat Penting / Dispensasi Penuh' },
      ],
      sealText: 'BPTI KEMENDIKBUDRISTEK RESMI',
      notes: 'Dasar resmi pemberian dispensasi izin meninggalkan proses belajar mengajar.',
    };
  }

  if (lower.includes('rapor') || lower.includes('nilai')) {
    return {
      title: 'LEMBAR HASIL BELAJAR (BUKU RAPOR SISWA)',
      category: 'Laporan Capaian Kompetensi',
      issuer: 'SMKN 46 JAKARTA',
      number: 'Rapor Semester 1 s.d. 5',
      holderName: applicantName,
      details: [
        { label: 'Nama Siswa', value: applicantName },
        { label: 'NISN', value: '0068123984' },
        { label: 'Kelas', value: 'XII RPL 1' },
        { label: 'Semester', value: '1 s.d. 5 (Tahun Pelajaran 2024 - 2026)' },
        { label: 'Rata-Rata Nilai Matematika', value: '94.2 (Sangat Baik)' },
        { label: 'Rata-Rata Fisika & Kimia', value: '92.5 (Sangat Baik)' },
        { label: 'Bahasa Indonesia & Inggris', value: '93.0 (Sangat Baik)' },
        { label: 'Peringkat Kelas', value: 'Peringkat 2 dari 36 Siswa' },
        { label: 'Predikat Kelakuan', value: 'A (Sangat Baik)' },
      ],
      sealText: 'DISAHKAN WALI KELAS & KEPALA SEKOLAH',
      notes: 'Dokumen portofolio akademik untuk keperluan seleksi beasiswa & perguruan tinggi.',
    };
  }

  // Generic fallback
  return {
    title: reqName || 'DOKUMEN PERSYARATAN ADMINISTRASI',
    category: 'Dokumen Lampiran Pelayanan',
    issuer: 'INSTANSI / SATUAN PENDIDIKAN TERKAIT',
    number: `BERKAS-${fileName.substring(0, 15).toUpperCase()}`,
    holderName: applicantName,
    details: [
      { label: 'Nama Berkas', value: fileName },
      { label: 'Kategori Syarat', value: reqName || 'Berkas Pendukung' },
      { label: 'Pemilik Dokumen', value: applicantName },
      { label: 'Status Format', value: 'Format Sesuai (PDF/Gambar Sah)' },
      { label: 'Hasil Pemeriksaan', value: 'Teks dan tanda tangan terbaca jelas' },
    ],
    sealText: 'ARSIP DIGITAL SEKOLAH TERVERIFIKASI',
    notes: 'Lampiran pendukung telah diunggah melalui portal SchoolServe.',
  };
}
