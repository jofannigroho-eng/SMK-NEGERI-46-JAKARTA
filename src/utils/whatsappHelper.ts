export interface WhatsAppNoticeOptions {
  recipientName: string;
  letterNumber: string;
  documentTitle: string;
  verificationToken?: string;
  schoolName?: string;
  phone?: string;
  ticketNumber?: string;
}

/**
 * Normalizes an Indonesian phone number to international WhatsApp format (e.g. 0812... -> 62812...).
 */
export function normalizeIndonesianPhone(phone: string): string {
  if (!phone) return '';
  // Remove non-digits
  let clean = phone.replace(/\D/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  } else if (!clean.startsWith('62') && clean.length >= 9) {
    clean = '62' + clean;
  }
  return clean;
}

/**
 * Formats an official, polite Indonesian school notification message for WhatsApp.
 */
export function formatSchoolWhatsAppMessage(options: WhatsAppNoticeOptions): string {
  const school = options.schoolName || 'SMKN 46 JAKARTA';
  const baseUrl = typeof window !== 'undefined' && window.location.origin 
    ? window.location.origin 
    : 'https://smkn46jakarta.sch.id';

  const verifyUrl = options.verificationToken 
    ? `${baseUrl}/?verify=${encodeURIComponent(options.verificationToken)}#verifikasi-arsip`
    : `${baseUrl}/#cek-tiket`;

  return (
`*PEMBERITAHUAN PELAYANAN PERSURATAN RESMI*
*${school.toUpperCase()}*
────────────────────────
Yth. Bapak/Ibu/Sdr *${options.recipientName}*,

Kami informasikan bahwa pengajuan dokumen persuratan dinas Anda telah *SELESAI DIPROSES* dan diterbitkan secara resmi oleh Tata Usaha ${school}:

📄 *Jenis Naskah:* ${options.documentTitle}
🔢 *Nomor Surat:* ${options.letterNumber}
${options.ticketNumber ? `🏷️ *Nomor Tiket:* ${options.ticketNumber}\n` : ''}${options.verificationToken ? `🔐 *Token Keabsahan:* ${options.verificationToken}\n` : ''}📅 *Status:* Sah & Terverifikasi (Ber-QR Code)

🌐 *Tautan Validasi & Unduh Arsip Digital:*
${verifyUrl}

Dokumen fisik/legalisir dapat diambil di Loket Pelayanan Terpadu Tata Usaha ${school} pada hari kerja (Senin - Jumat, pukul 07.30 - 15.30 WIB) dengan menunjukkan pesan ini atau nomor tiket.

Terima kasih atas kerjasamanya.
Hormat kami,
*Pelayanan Terpadu Tata Usaha ${school}*`
  );
}

/**
 * Generates direct WhatsApp click-to-chat URL.
 */
export function createWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = normalizeIndonesianPhone(phone);
  const encodedText = encodeURIComponent(message);
  return cleanPhone 
    ? `https://wa.me/${cleanPhone}?text=${encodedText}`
    : `https://wa.me/?text=${encodedText}`;
}
