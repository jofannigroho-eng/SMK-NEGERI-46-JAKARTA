import React, { useState } from 'react';
import { 
  X, 
  MessageCircle, 
  Send, 
  Copy, 
  Check, 
  Phone, 
  User, 
  FileText, 
  ExternalLink, 
  ShieldCheck, 
  BookOpenCheck 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { 
  formatSchoolWhatsAppMessage, 
  createWhatsAppUrl, 
  normalizeIndonesianPhone 
} from '../../utils/whatsappHelper';

interface WhatsAppNotificationModalProps {
  recipientName: string;
  letterNumber: string;
  documentTitle: string;
  verificationToken?: string;
  initialPhone?: string;
  ticketNumber?: string;
  onClose: () => void;
  onLoggedToExpedition?: () => void;
}

export const WhatsAppNotificationModal: React.FC<WhatsAppNotificationModalProps> = ({
  recipientName,
  letterNumber,
  documentTitle,
  verificationToken,
  initialPhone = '',
  ticketNumber,
  onClose,
  onLoggedToExpedition,
}) => {
  const { schoolSettings, addExpedition } = useApp();

  const [phone, setPhone] = useState(initialPhone || '0812-9876-5432');
  const [copied, setCopied] = useState(false);
  const [logged, setLogged] = useState(false);

  const messageText = formatSchoolWhatsAppMessage({
    recipientName,
    letterNumber,
    documentTitle,
    verificationToken,
    schoolName: schoolSettings.name,
    phone,
    ticketNumber,
  });

  const waUrl = createWhatsAppUrl(phone, messageText);

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    window.open(waUrl, '_blank');
  };

  const handleRecordExpedition = () => {
    if (logged) return;

    addExpedition({
      letterNumber,
      documentTitle,
      recipientName,
      recipientType: recipientName.toLowerCase().includes('orang tua') ? 'ORANG_TUA' : 'SISWA',
      handoverDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      receivedBy: `${recipientName} (Notifikasi WhatsApp)`,
      officerName: 'Siti Rahmawati, S.AP (Petugas TU)',
      notes: `Notifikasi dikirim via WhatsApp ke nomor ${phone}`,
      phone,
      status: 'SELESAI_DIGITAL',
      verificationToken,
    });

    setLogged(true);
    if (onLoggedToExpedition) onLoggedToExpedition();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-emerald-900/20 bg-linear-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 text-white shadow-xs">
              <MessageCircle className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Kirim Notifikasi WhatsApp E-Surat
                </h2>
                <span className="text-[10px] bg-emerald-400/20 text-emerald-200 font-semibold px-2 py-0.5 rounded border border-emerald-300/30">
                  Resmi TU
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                Kirim pesan konfirmasi resmi ke siswa/pemohon saat surat selesai diproses
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto text-xs text-slate-700">
          
          {/* Target Phone Input */}
          <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Nomor WhatsApp Pemohon:</span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                Format: 08xx / 628xx
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Contoh: 0812-9876-5432"
                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                +{normalizeIndonesianPhone(phone) || '62...'}
              </span>
            </div>
          </div>

          {/* WhatsApp Chat Preview Bubble */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700">Pratinjau Pesan Resmi (Otomatis Tersusun):</span>
              <button
                type="button"
                onClick={handleCopy}
                className={`font-semibold px-2 py-0.5 rounded text-[10px] flex items-center gap-1 transition-colors ${
                  copied ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Tersalin ke Clipboard' : 'Salin Pesan'}</span>
              </button>
            </div>

            <div className="bg-[#EFEAE2] p-4 rounded-2xl border border-slate-300/80 shadow-inner">
              <div className="bg-white p-3.5 rounded-xl shadow-xs max-w-md border-l-4 border-emerald-500 text-[11px] text-slate-800 space-y-2 whitespace-pre-line leading-relaxed font-sans">
                {messageText}
              </div>
              <div className="mt-2 text-right">
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB ✓✓
                </span>
              </div>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              Tautan validasi pada pesan langsung mengarahkan pemohon ke portal arsip digital <strong>{schoolSettings.name}</strong> untuk mengunduh salinan resmi ber-QR Code kapan saja.
            </p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleRecordExpedition}
            disabled={logged}
            className={`w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border ${
              logged 
                ? 'bg-slate-100 text-slate-400 border-slate-200' 
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-2xs'
            }`}
          >
            <BookOpenCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>{logged ? 'Sudah Dicatat di Ekspedisi' : 'Catat ke Buku Ekspedisi'}</span>
          </button>

          <div className="w-full sm:w-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-white text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin!' : 'Salin Teks'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Buka WhatsApp</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
