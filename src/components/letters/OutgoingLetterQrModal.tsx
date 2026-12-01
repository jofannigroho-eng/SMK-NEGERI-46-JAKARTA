import React, { useState, useEffect } from 'react';
import { 
  X, 
  QrCode, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  FileText, 
  Calendar, 
  User, 
  Building2, 
  Hash, 
  Printer, 
  RefreshCw 
} from 'lucide-react';
import { OutgoingLetter, IssuedDocument, SchoolSettings } from '../../types';
import { 
  getOutgoingLetterQrPackage, 
  LetterVerificationInfo, 
  downloadQrCodeImage 
} from '../../utils/qrGenerator';
import { generateLetterPdf } from '../../utils/pdfGenerator';
import { SchoolLogo } from '../common/SchoolLogo';

interface OutgoingLetterQrModalProps {
  letter: OutgoingLetter | IssuedDocument;
  schoolSettings: SchoolSettings;
  onClose: () => void;
  onOpenVerification?: (token: string) => void;
}

export const OutgoingLetterQrModal: React.FC<OutgoingLetterQrModalProps> = ({
  letter,
  schoolSettings,
  onClose,
  onOpenVerification
}) => {
  const [qrInfo, setQrInfo] = useState<LetterVerificationInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    getOutgoingLetterQrPackage(letter, schoolSettings.name)
      .then(info => {
        if (active) {
          setQrInfo(info);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('Error generating QR package:', err);
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [letter, schoolSettings.name]);

  const handleCopyLink = () => {
    if (!qrInfo) return;
    navigator.clipboard.writeText(qrInfo.verificationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadQrPng = () => {
    if (!qrInfo) return;
    const safeNum = qrInfo.letterNumber.replace(/[/\\?%*:|"<>]/g, '_');
    downloadQrCodeImage(qrInfo.qrDataUrl, `QR_Verifikasi_${safeNum}.png`);
  };

  const handleDownloadPdfWithQr = () => {
    if (!qrInfo) return;
    setDownloadingPdf(true);

    try {
      const isIssued = 'templateCode' in letter;
      const doc = generateLetterPdf({
        schoolSettings,
        letterNumber: qrInfo.letterNumber,
        verificationToken: qrInfo.token,
        qrDataUrl: qrInfo.qrDataUrl,
        request: {
          id: qrInfo.archiveId,
          ticketNumber: 'TKT-AGENDA-OUT',
          serviceId: 'srv-outgoing',
          serviceName: qrInfo.subject,
          serviceCategory: 'Surat Keluar Kedinasan',
          applicantId: 'tu-smkn46',
          applicantName: qrInfo.recipient,
          applicantRole: 'PETUGAS_TU',
          applicantIdentifier: 'AGENDA-SMKN46',
          applicantClassOrYear: 'Dinas / Eksternal',
          applicantPhone: schoolSettings.phone,
          applicantEmail: schoolSettings.email,
          createdAt: qrInfo.issuedDate,
          updatedAt: qrInfo.issuedDate,
          status: 'COMPLETED',
          slaDueDate: qrInfo.issuedDate,
          formValues: {
            keperluan: qrInfo.subject,
            instansi_tujuan: qrInfo.recipient
          },
          attachments: [],
          statusHistory: [],
          approvals: []
        },
        template: isIssued ? undefined : {
          id: 'tpl-outgoing-std',
          code: 'TPL-OUTGOING',
          name: qrInfo.subject.toUpperCase(),
          category: 'Kedinasan',
          classificationCode: qrInfo.letterNumber.split('/')[0] || '005',
          numberPattern: '{code}/{seq}/SMKN46-JKT/{month_roman}/{year}',
          bodyTemplate: `Surat Keluar resmi naskah dinas ${schoolSettings.name} yang diterbitkan dengan pengesahan tanda tangan manual Kepala Sekolah & cap dinas resmi, serta tercatat pada Buku Agenda Surat Keluar dan tersimpan dalam Arsip Digital Sekolah.`,
          signatoryTitle: `Kepala ${schoolSettings.name}`,
          signatoryName: qrInfo.signatory,
          signatoryNip: schoolSettings.principalNip,
          active: true,
          version: 1
        }
      });

      const safeNum = qrInfo.letterNumber.replace(/[/\\?%*:|"<>]/g, '_');
      doc.save(`Surat_Keluar_Resmi_${safeNum}.pdf`);
    } catch (e) {
      console.error('Failed to generate PDF with QR:', e);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleTestVerification = () => {
    if (!qrInfo) return;
    if (onOpenVerification) {
      onOpenVerification(qrInfo.token);
    } else {
      window.open(qrInfo.verificationUrl, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[94vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
        
        {/* Header Modal */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-linear-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SchoolLogo size={42} />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Utilitas QR Code & Arsip Digital Surat Keluar
                </h2>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 font-semibold px-2 py-0.5 rounded border border-blue-400/30 font-mono">
                  SMKN 46 JAKARTA
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Generate kode QR resmi bertaut langsung ke Arsip Digital Sekolah untuk verifikasi keaslian naskah dinas
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto text-xs text-slate-700">
          
          {loading || !qrInfo ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
              <span>Membuat QR Code Berverifikasi Arsip...</span>
            </div>
          ) : (
            <>
              {/* Top Banner Notice */}
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200/80 flex items-start gap-2.5 text-blue-900">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5 leading-relaxed">
                  <div className="font-bold text-xs">QR Code Resmi Naskah Dinas SMKN 46 JAKARTA</div>
                  <p className="text-[11px] text-blue-800">
                    Setiap surat keluar resmi dilengkapi QR Code ber-token unik yang dapat dipindai oleh penerima/instansi luar untuk memverifikasi keaslian dokumen secara langsung di arsip digital sekolah.
                  </p>
                </div>
              </div>

              {/* Main QR + Details Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                
                {/* QR Code Display Card */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-3">
                  <div className="bg-white p-3 rounded-xl shadow-xs border border-slate-200 relative group">
                    <img 
                      src={qrInfo.qrDataUrl} 
                      alt={`QR Code ${qrInfo.letterNumber}`} 
                      className="w-44 h-44 sm:w-48 sm:h-48 object-contain"
                    />
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadQrPng}
                        className="px-2.5 py-1.5 bg-white text-slate-900 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-md hover:bg-slate-100"
                      >
                        <Download className="w-3 h-3" /> Unduh PNG
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                      Token Verifikasi
                    </span>
                    <span className="font-mono font-extrabold text-xs text-blue-700 bg-blue-100/70 px-2.5 py-1 rounded-md border border-blue-200 inline-block">
                      {qrInfo.token}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadQrPng}
                    className="w-full py-1.5 px-3 rounded-lg border border-slate-200 hover:bg-white text-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Unduh Gambar QR (PNG)</span>
                  </button>
                </div>

                {/* Letter Metadata Details */}
                <div className="sm:col-span-7 space-y-3">
                  
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/90 space-y-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        Nomor Surat Resmi (SMKN 46 JAKARTA)
                      </span>
                      <div className="font-mono font-bold text-sm text-slate-900 flex items-center gap-1.5 mt-0.5">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="truncate">{qrInfo.letterNumber}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70 text-[11px]">
                      <div>
                        <span className="text-slate-400 text-[10px] block">Penerima Naskah:</span>
                        <span className="font-semibold text-slate-800 line-clamp-1">{qrInfo.recipient}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block">Tanggal Kirim:</span>
                        <span className="font-medium text-slate-700">{qrInfo.issuedDate}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/70 text-[11px]">
                      <span className="text-slate-400 text-[10px] block">Perihal Surat:</span>
                      <p className="font-medium text-slate-800 line-clamp-2">{qrInfo.subject}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/70 text-[11px] flex items-center justify-between">
                      <div>
                        <span className="text-slate-400 text-[10px] block">Penandatangan:</span>
                        <span className="font-semibold text-slate-800">{qrInfo.signatory}</span>
                      </div>
                      <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> Sah & Aktif
                      </span>
                    </div>
                  </div>

                  {/* Embedded Verification URL Box */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-slate-700">
                      Tautan Verifikasi Arsip Digital yang Tertanam di QR:
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input 
                        type="text" 
                        readOnly 
                        value={qrInfo.verificationUrl}
                        className="flex-1 font-mono text-[10px] bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700 truncate select-all focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className={`px-3 py-2 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors shadow-xs shrink-0 ${
                          copied 
                            ? 'bg-emerald-600 text-white' 
                            : 'bg-slate-800 hover:bg-slate-900 text-white'
                        }`}
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Tersalin!' : 'Salin'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Hash info */}
                  <div className="text-[10px] text-slate-400 font-mono truncate">
                    Hash Integritas: {qrInfo.integrityHash}
                  </div>

                </div>

              </div>

              {/* Action Buttons Bar */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleTestVerification}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Uji Validasi di Portal Arsip</span>
                </button>

                <div className="w-full sm:w-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPdfWithQr}
                    disabled={downloadingPdf}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{downloadingPdf ? 'Menyiapkan PDF...' : 'Cetak / Unduh PDF Ber-QR'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </>
          )}

        </div>

      </div>
    </div>
  );
};
