import jsPDF from 'jspdf';
import { SchoolSettings, ServiceRequest, LetterTemplate } from '../types';
import { OFFICIAL_SMKN46_LOGO_DATA_URL } from './officialLogoBase64';

export interface GeneratePdfOptions {
  schoolSettings: SchoolSettings;
  request: ServiceRequest;
  template?: LetterTemplate;
  letterNumber: string;
  verificationToken: string;
  qrDataUrl?: string;
  principalSignatureDataUrl?: string;
}

export function generateLetterPdf(options: GeneratePdfOptions): jsPDF {
  const { schoolSettings, request, template, letterNumber, verificationToken } = options;
  
  // Standard A4 portrait in mm: 210 x 297
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const leftMargin = 25;
  const rightMargin = 185;
  const contentWidth = rightMargin - leftMargin;

  // 1. KOP SURAT
  // Official School Emblem of SMKN 46 Jakarta (from official uploaded emblem)
  try {
    doc.addImage(OFFICIAL_SMKN46_LOGO_DATA_URL, 'PNG', 24, 15, 23, 23);
  } catch {
    // Vector fallback if image embedding fails
    const logoCenterX = 36;
    const logoCenterY = 26;
    doc.setFillColor(30, 58, 138);
    doc.circle(logoCenterX, logoCenterY, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6);
    doc.setFont('helvetica', 'bold');
    doc.text('SMKN 46', logoCenterX, logoCenterY + 2, { align: 'center' });
  }

  // Kop Text
  doc.setTextColor(30, 41, 59); // slate-800
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('PEMERINTAH PROVINSI DAERAH KHUSUS IBUKOTA JAKARTA', 115, 18, { align: 'center' });
  doc.text('DINAS PENDIDIKAN', 115, 22.5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(schoolSettings.name.toUpperCase(), 115, 28, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`${schoolSettings.address}, ${schoolSettings.provinceCity}`, 115, 33, { align: 'center' });
  doc.text(`Telp: ${schoolSettings.phone} | Email: ${schoolSettings.email} | Web: ${schoolSettings.website}`, 115, 37, { align: 'center' });

  // Garis Ganda Kop Surat
  doc.setDrawColor(15, 23, 42); // slate-900
  doc.setLineWidth(0.8);
  doc.line(leftMargin, 41, rightMargin, 41);
  doc.setLineWidth(0.25);
  doc.line(leftMargin, 42.2, rightMargin, 42.2);

  // 2. JUDUL SURAT & NOMOR
  let currentY = 52;
  const documentTitle = template ? template.name.toUpperCase() : 'SURAT KETERANGAN RESMI';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(documentTitle, 105, currentY, { align: 'center' });

  // Underline judul
  const titleWidth = doc.getTextWidth(documentTitle);
  doc.setLineWidth(0.3);
  doc.line(105 - (titleWidth / 2), currentY + 1, 105 + (titleWidth / 2), currentY + 1);

  currentY += 5.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Nomor: ${letterNumber}`, 105, currentY, { align: 'center' });

  // 3. ISI SURAT
  currentY += 12;
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');

  doc.text(`Yang bertanda tangan di bawah ini, Kepala ${schoolSettings.name} menerangkan bahwa:`, leftMargin, currentY);

  currentY += 8;
  const labelColX = leftMargin + 6;
  const colonColX = leftMargin + 50;
  const valueColX = leftMargin + 54;
  const lineHeight = 6;

  // Applicant info
  const isAlumni = request.applicantRole === 'ALUMNI';

  doc.text('Nama Lengkap', labelColX, currentY);
  doc.text(':', colonColX, currentY);
  doc.setFont('helvetica', 'bold');
  doc.text(request.applicantName.toUpperCase(), valueColX, currentY);
  doc.setFont('helvetica', 'normal');
  currentY += lineHeight;

  doc.text(isAlumni ? 'Nomor Induk Siswa (NISN)' : 'NISN / NIS', labelColX, currentY);
  doc.text(':', colonColX, currentY);
  doc.text(request.applicantIdentifier || '-', valueColX, currentY);
  currentY += lineHeight;

  doc.text(isAlumni ? 'Tahun Kelulusan' : 'Kelas / Tingkat', labelColX, currentY);
  doc.text(':', colonColX, currentY);
  doc.text(request.applicantClassOrYear || '-', valueColX, currentY);
  currentY += lineHeight;

  if (isAlumni && request.formValues['nomor_ijazah']) {
    doc.text('Nomor Ijazah Asli', labelColX, currentY);
    doc.text(':', colonColX, currentY);
    doc.text(request.formValues['nomor_ijazah'], valueColX, currentY);
    currentY += lineHeight;
  }

  doc.text('Sekolah Asal', labelColX, currentY);
  doc.text(':', colonColX, currentY);
  doc.text(schoolSettings.name, valueColX, currentY);
  currentY += 10;

  // Body content
  let bodyParagraph = '';
  if (template?.code === 'TPL-KET-AKTIF') {
    bodyParagraph = `Adalah benar peserta didik yang aktif terdaftar dan mengikuti kegiatan belajar mengajar pada ${schoolSettings.name} pada Tahun Pelajaran ${schoolSettings.academicYear}.\n\nSurat keterangan ini diberikan atas permohonan yang bersangkutan untuk keperluan:\n"${request.formValues['keperluan'] || 'Keperluan Administrasi Resmi'}" yang ditujukan kepada ${request.formValues['instansi_tujuan'] || 'pihak berkepentingan'}.`;
  } else if (template?.code === 'TPL-DISPENSASI') {
    bodyParagraph = `Diberikan izin dispensasi untuk tidak mengikuti kegiatan pembelajaran tatap muka sehubungan dengan keikutsertaan dalam kegiatan "${request.formValues['nama_kegiatan'] || 'Kegiatan Resmi'}" yang diselenggarakan oleh ${request.formValues['penyelenggara'] || 'Panitia Pelaksana'} pada tanggal ${request.formValues['tanggal_mulai'] || '-'} s.d. ${request.formValues['tanggal_selesai'] || '-'}. Siswa yang bersangkutan tetap diwajibkan menyelesaikan tugas mandiri.`;
  } else if (template?.code === 'TPL-LEGALISIR') {
    bodyParagraph = `Berdasarkan pencocokan dokumen pada Buku Induk dan Arsip Kelulusan ${schoolSettings.name}, diterangkan bahwa fotokopi Ijazah atas nama tersebut di atas telah dicocokkan sesuai dengan dokumen aslinya yang tersimpan pada arsip sekolah, serta dinyatakan SAH dan BENAR untuk keperluan: "${request.formValues['keperluan'] || 'Pemberkasan Resmi'}".`;
  } else if (template?.code === 'TPL-REKOMENDASI') {
    bodyParagraph = `Berdasarkan evaluasi rekam jejak akademik, kedisiplinan, serta kepribadian selama menempuh studi di sekolah kami, siswa tersebut memiliki integritas tinggi dan dedikasi luar biasa untuk mengikuti program: "${request.formValues['jenis_rekomendasi'] || 'Program Rekomendasi'}" dengan prestasi unggulan: ${request.formValues['prestasi_tertinggi'] || 'Prestasi Akademik Terbaik'}.`;
  } else {
    bodyParagraph = `Adalah benar terdaftar dalam arsip administrasi resmi ${schoolSettings.name}. Surat ini dibuat dengan sesungguhnya untuk dipergunakan sebagaimana mestinya sesuai ketentuan perundang-undangan yang berlaku.`;
  }

  const splitBody = doc.splitTextToSize(bodyParagraph, contentWidth);
  doc.text(splitBody, leftMargin, currentY);
  currentY += (splitBody.length * 5) + 6;

  const closingText = 'Demikian surat keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya oleh pihak yang berkepentingan.';
  const splitClosing = doc.splitTextToSize(closingText, contentWidth);
  doc.text(splitClosing, leftMargin, currentY);
  currentY += 16;

  // 4. TANDA TANGAN & STEMPEL
  const signX = 125;
  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  doc.text(`Jakarta, ${todayFormatted}`, signX, currentY);
  currentY += 4.5;
  doc.setFont('helvetica', 'bold');
  doc.text('Kepala SMK Negeri 46 Jakarta,', signX, currentY);

  currentY += 6;
  // Official Digital Seal / Stempel Basah Representasi
  doc.setDrawColor(220, 38, 38); // Crimson / red stamp
  doc.setLineWidth(0.6);
  doc.circle(signX - 10, currentY + 10, 14);
  doc.circle(signX - 10, currentY + 10, 12);
  doc.setTextColor(220, 38, 38);
  doc.setFontSize(5);
  doc.setFont('helvetica', 'bold');
  doc.text('DINAS PENDIDIKAN DKI JAKARTA', signX - 10, currentY + 5, { align: 'center' });
  doc.text('SMK NEGERI 46', signX - 10, currentY + 10, { align: 'center' });
  doc.text('★ JAKARTA ★', signX - 10, currentY + 13, { align: 'center' });
  doc.text('RESMI TERVERIFIKASI', signX - 10, currentY + 16, { align: 'center' });

  // Tanda Tangan Basah Manual (Sentuh Tangan / Manual Hand-drawn Signature)
  const handDrawnSig = options.principalSignatureDataUrl || request.principalSignatureDataUrl;
  if (handDrawnSig) {
    try {
      doc.addImage(handDrawnSig, 'PNG', signX + 2, currentY + 3, 46, 17);
    } catch {
      // Fallback to fluid pen stroke lines
      doc.setDrawColor(30, 58, 138);
      doc.setLineWidth(0.85);
      doc.lines([[6, -8], [5, 10], [7, -12], [8, 11], [10, -5], [12, 2], [4, -8], [-2, 6], [15, -1]], signX + 4, currentY + 15, [1, 1]);
    }
  } else {
    // Default manual pen stroke representation
    doc.setDrawColor(30, 58, 138); // Classic dark blue ballpoint pen
    doc.setLineWidth(0.85);
    doc.lines([[6, -8], [5, 10], [7, -12], [8, 11], [10, -5], [12, 2], [4, -8], [-2, 6], [15, -1]], signX + 4, currentY + 15, [1, 1]);
    doc.setLineWidth(0.5);
    doc.lines([[4, -5], [6, 4], [12, -2], [-22, 6], [32, -1]], signX + 2, currentY + 14, [1, 1]);
  }

  // Guide indication for official manual signature
  doc.setTextColor(148, 163, 184); // Slate-400
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6);
  doc.text('(Tanda Tangan Manual & Cap Basah)', signX + 27, currentY + 21, { align: 'center' });

  currentY += 24;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text(schoolSettings.principalName, signX, currentY);

  const nameWidth = doc.getTextWidth(schoolSettings.principalName);
  doc.setLineWidth(0.25);
  doc.line(signX, currentY + 0.8, signX + nameWidth, currentY + 0.8);

  currentY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`NIP. ${schoolSettings.principalNip}`, signX, currentY);

  // 5. FOOTER VERIFIKASI QR & TOKEN
  const footerY = 245;
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.3);
  doc.roundedRect(leftMargin, footerY, contentWidth, 32, 2, 2, 'D');

  // Real or Vector QR Code
  const qrX = leftMargin + 4;
  const qrY = footerY + 4;
  const qrSize = 24;

  if (options.qrDataUrl) {
    try {
      doc.addImage(options.qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);
    } catch {
      // Fallback to vector pattern if image embedding fails
      doc.setFillColor(15, 23, 42);
      doc.rect(qrX, qrY, qrSize, qrSize, 'F');
      doc.setFillColor(255, 255, 255);
      doc.rect(qrX + 3, qrY + 3, 6, 6, 'F');
      doc.rect(qrX + 15, qrY + 3, 6, 6, 'F');
      doc.rect(qrX + 3, qrY + 15, 6, 6, 'F');
    }
  } else {
    // Vector QR representation
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(qrX, qrY, qrSize, qrSize, 'F');
    // QR pattern blocks
    doc.setFillColor(255, 255, 255);
    doc.rect(qrX + 3, qrY + 3, 6, 6, 'F');
    doc.rect(qrX + 15, qrY + 3, 6, 6, 'F');
    doc.rect(qrX + 3, qrY + 15, 6, 6, 'F');
    doc.setFillColor(15, 23, 42);
    doc.rect(qrX + 4.5, qrY + 4.5, 3, 3, 'F');
    doc.rect(qrX + 16.5, qrY + 4.5, 3, 3, 'F');
    doc.rect(qrX + 4.5, qrY + 16.5, 3, 3, 'F');
    // QR center pixels
    doc.setFillColor(255, 255, 255);
    doc.rect(qrX + 11, qrY + 5, 2, 2, 'F');
    doc.rect(qrX + 9, qrY + 11, 6, 3, 'F');
    doc.rect(qrX + 12, qrY + 16, 3, 4, 'F');
  }

  // Text info beside QR
  const infoX = qrX + qrSize + 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 58, 138);
  doc.text('VERIFIKASI KEASLIAN DOKUMEN DIGITAL (SCHOOLSERVE)', infoX, footerY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Dokumen ini sah dan diterbitkan secara digital oleh Tata Usaha ${schoolSettings.name}.`, infoX, footerY + 12.5);
  doc.text('Untuk memverifikasi keabsahan tanda tangan dan nomor surat ini:', infoX, footerY + 16.5);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(`KODE TOKEN: ${verificationToken}`, infoX, footerY + 21.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Tautan Verifikasi: ${schoolSettings.website}/verify?token=${verificationToken}`, infoX, footerY + 26);

  return doc;
}

export function downloadLetterPdf(options: GeneratePdfOptions, filename?: string): void {
  const doc = generateLetterPdf(options);
  const targetName = filename || `Surat_${options.letterNumber.replace(/[/\\?%*:|"<>]/g, '_')}.pdf`;
  doc.save(targetName);
}

export function getLetterPdfDataUri(options: GeneratePdfOptions): string {
  const doc = generateLetterPdf(options);
  return doc.output('datauristring');
}
