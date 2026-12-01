import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  CheckCircle2, 
  FileText, 
  Building2, 
  User, 
  Calendar, 
  ShieldCheck, 
  QrCode,
  Clock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolLogo } from './SchoolLogo';

interface HandoverReceiptModalProps {
  receiptNumber?: string;
  letterNumber: string;
  documentTitle: string;
  recipientName: string;
  recipientIdentifier?: string;
  handoverDate?: string;
  receivedBy?: string;
  officerName?: string;
  verificationToken?: string;
  qrDataUrl?: string;
  notes?: string;
  onClose: () => void;
}

export const HandoverReceiptModal: React.FC<HandoverReceiptModalProps> = ({
  receiptNumber = `EXP-${new Date().getFullYear()}/10/021`,
  letterNumber,
  documentTitle,
  recipientName,
  recipientIdentifier = '-',
  handoverDate = new Date().toISOString().replace('T', ' ').substring(0, 16),
  receivedBy = recipientName,
  officerName = 'Siti Rahmawati, S.AP (Petugas TU)',
  verificationToken = 'VRF-982A-C71F-2026',
  qrDataUrl,
  notes = 'Dokumen naskah dinas resmi telah diserahkan dalam keadaan lengkap & sah.',
  onClose,
}) => {
  const { schoolSettings } = useApp();
  const printAreaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[94vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
        
        {/* Header (Screen only) */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600 text-white">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Resi Tanda Terima Penyerahan Dokumen</h2>
              <p className="text-[11px] text-slate-400">Bukti Fisik / Digital Ekspedisi Tata Usaha {schoolSettings.name}</p>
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

        {/* Receipt Printable Card */}
        <div className="p-4 sm:p-6 overflow-y-auto">
          <div 
            ref={printAreaRef}
            className="p-5 rounded-2xl border-2 border-slate-300 bg-white text-slate-900 space-y-4 font-sans text-xs shadow-xs print:border print:m-0 print:p-4"
          >
            {/* Kop Sekolah Resi */}
            <div className="text-center pb-3 border-b-2 border-slate-900 space-y-1">
              <div className="flex justify-center mb-1">
                <SchoolLogo size={42} />
              </div>
              <div className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                PEMERINTAH PROVINSI DKI JAKARTA · DINAS PENDIDIKAN
              </div>
              <div className="text-sm font-extrabold tracking-tight text-slate-950">
                {schoolSettings.name.toUpperCase()}
              </div>
              <div className="text-[9px] text-slate-500">
                {schoolSettings.address} · Telp: {schoolSettings.phone}
              </div>
            </div>

            {/* Title & Receipt Number */}
            <div className="flex items-center justify-between bg-slate-100 p-2.5 rounded-xl border border-slate-200">
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase block">Resi Tanda Terima Naskah</span>
                <span className="font-mono font-extrabold text-xs text-blue-900">{receiptNumber}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-slate-500 block">Waktu Serah Terima</span>
                <span className="text-[10px] font-bold text-slate-800 font-mono">{handoverDate} WIB</span>
              </div>
            </div>

            {/* Document Details Grid */}
            <div className="space-y-2 border border-slate-200 rounded-xl p-3 bg-slate-50/60 text-[11px]">
              <div className="flex justify-between items-start gap-2">
                <span className="text-slate-500 shrink-0">Nomor Surat:</span>
                <span className="font-mono font-bold text-slate-900 text-right">{letterNumber}</span>
              </div>
              <div className="flex justify-between items-start gap-2">
                <span className="text-slate-500 shrink-0">Hal / Naskah:</span>
                <span className="font-bold text-slate-800 text-right">{documentTitle}</span>
              </div>
              <div className="flex justify-between items-start gap-2 pt-1 border-t border-slate-200/80">
                <span className="text-slate-500 shrink-0">Nama Pemohon:</span>
                <span className="font-semibold text-slate-900 text-right">{recipientName}</span>
              </div>
              {recipientIdentifier !== '-' && (
                <div className="flex justify-between items-start gap-2">
                  <span className="text-slate-500 shrink-0">NISN / Identitas:</span>
                  <span className="font-mono text-slate-800 text-right">{recipientIdentifier}</span>
                </div>
              )}
              <div className="flex justify-between items-start gap-2 pt-1 border-t border-slate-200/80">
                <span className="text-slate-500 shrink-0">Diterima Oleh:</span>
                <span className="font-bold text-emerald-800 text-right">{receivedBy}</span>
              </div>
              <div className="flex justify-between items-start gap-2">
                <span className="text-slate-500 shrink-0">Petugas TU:</span>
                <span className="text-slate-700 text-right">{officerName}</span>
              </div>
              {notes && (
                <div className="pt-1 border-t border-slate-200/80 text-[10px] text-slate-500 italic">
                  Catatan: {notes}
                </div>
              )}
            </div>

            {/* Signature Blocks */}
            <div className="grid grid-cols-2 gap-4 pt-3 text-center text-[10px]">
              <div className="space-y-12">
                <div className="text-slate-600">Pihak Penerima / Pemohon,</div>
                <div>
                  <div className="font-bold text-slate-900 underline">{receivedBy}</div>
                  <div className="text-[9px] text-slate-400">Tanda Tangan / Cap</div>
                </div>
              </div>

              <div className="space-y-12">
                <div className="text-slate-600">Petugas Loket Tata Usaha,</div>
                <div>
                  <div className="font-bold text-slate-900 underline">{officerName.split('(')[0].trim()}</div>
                  <div className="text-[9px] text-slate-400">NIP / Cap Tata Usaha</div>
                </div>
              </div>
            </div>

            {/* Bottom Security Note & Token */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-500">
              <div className="flex items-center gap-1 text-emerald-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Terdata di Buku Ekspedisi Resmi</span>
              </div>
              <div className="font-mono">
                Token: {verificationToken}
              </div>
            </div>

          </div>
        </div>

        {/* Footer Buttons (Screen only) */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 print:hidden">
          <span className="text-[11px] text-slate-500">
            Dapat dicetak sebagai bukti fisik arsip loket
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Resi Tanda Terima</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-white text-slate-700 font-semibold text-xs"
            >
              Tutup
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
