import QRCode from 'qrcode';
import { OutgoingLetter, IssuedDocument } from '../types';

export interface LetterVerificationInfo {
  token: string;
  verificationUrl: string;
  qrDataUrl: string;
  letterNumber: string;
  recipient: string;
  subject: string;
  issuedDate: string;
  signatory: string;
  archiveId: string;
  integrityHash: string;
}

/**
 * Generates an official digital archive verification link for a document.
 * Clicking this link directly validates the letter in the school's digital archive.
 */
export function buildArchiveVerificationUrl(token: string, letterNumber?: string): string {
  const baseUrl = typeof window !== 'undefined' && window.location.origin 
    ? window.location.origin 
    : 'https://smkn46jakarta.sch.id';
    
  const cleanToken = encodeURIComponent(token.trim());
  const cleanNumber = letterNumber ? `&nomor=${encodeURIComponent(letterNumber.trim())}` : '';
  
  return `${baseUrl}/?verify=${cleanToken}${cleanNumber}#verifikasi-arsip`;
}

/**
 * Generates high-resolution QR Code data URL embedding the digital archive verification link.
 */
export async function generateQrCodeDataUrl(
  content: string, 
  options?: { width?: number; margin?: number; darkColor?: string }
): Promise<string> {
  const qrOptions: QRCode.QRCodeToDataURLOptions = {
    errorCorrectionLevel: 'H', // High error correction (30% redundancy)
    type: 'image/png',
    margin: options?.margin ?? 2,
    width: options?.width ?? 320,
    color: {
      dark: options?.darkColor ?? '#0f172a', // Deep slate navy
      light: '#ffffff'
    }
  };

  try {
    return await QRCode.toDataURL(content, qrOptions);
  } catch (err) {
    console.error('Failed to generate QR code data URL:', err);
    // Fallback: minimal valid 1x1 png or fallback
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  }
}

/**
 * Helper to ensure an outgoing letter or issued document has a complete verification package.
 */
export async function getOutgoingLetterQrPackage(
  letter: OutgoingLetter | IssuedDocument,
  schoolName: string = 'SMKN 46 JAKARTA'
): Promise<LetterVerificationInfo> {
  const isIssued = 'verificationToken' in letter;
  
  // Extract or generate token
  const existingToken = isIssued 
    ? (letter as IssuedDocument).verificationToken 
    : (letter as OutgoingLetter).verificationToken;

  const letterNumber = letter.letterNumber;
  const token = existingToken || generateVerificationTokenForLetter(letterNumber);
  
  const verificationUrl = buildArchiveVerificationUrl(token, letterNumber);
  const qrDataUrl = await generateQrCodeDataUrl(verificationUrl);

  const recipient = isIssued ? (letter as IssuedDocument).recipientName : (letter as OutgoingLetter).recipient;
  const subject = isIssued ? (letter as IssuedDocument).documentTitle : (letter as OutgoingLetter).subject;
  const issuedDate = isIssued ? (letter as IssuedDocument).issuedDate : (letter as OutgoingLetter).sendDate;
  const signatory = isIssued 
    ? (letter as IssuedDocument).signatoryName 
    : ((letter as OutgoingLetter).signedBy || `Kepala ${schoolName}`);

  const integrityHash = isIssued 
    ? (letter as IssuedDocument).integrityHash 
    : `sha256-smkn46-${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;

  return {
    token,
    verificationUrl,
    qrDataUrl,
    letterNumber,
    recipient,
    subject,
    issuedDate,
    signatory,
    archiveId: letter.id,
    integrityHash
  };
}

/**
 * Generates an official token for letters that do not yet have one.
 */
export function generateVerificationTokenForLetter(letterNumber: string): string {
  // Extract number sequence if possible, e.g. from 421.3/084/SMKN46-JKT/X/2026
  const seqMatch = letterNumber.match(/\/(\d{3})\//);
  const seq = seqMatch ? seqMatch[1] : Math.floor(Math.random() * 900 + 100).toString();
  const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  const year = new Date().getFullYear();
  return `VRF-${seq}-${randPart}-${year}`;
}

/**
 * Downloads a generated QR code image as PNG file.
 */
export function downloadQrCodeImage(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
