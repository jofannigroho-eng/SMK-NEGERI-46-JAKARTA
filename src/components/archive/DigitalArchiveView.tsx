import React, { useState } from 'react';
import { 
  Archive, 
  Search, 
  Download, 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  ExternalLink,
  Hash,
  User,
  QrCode
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadLetterPdf } from '../../utils/pdfGenerator';
import { OutgoingLetterQrModal } from '../letters/OutgoingLetterQrModal';
import { IssuedDocument } from '../../types';

export const DigitalArchiveView: React.FC = () => {
  const { issuedDocuments, schoolSettings, serviceRequests, letterTemplates, openVerificationWithToken } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocForQr, setSelectedDocForQr] = useState<IssuedDocument | null>(null);

  const filteredDocs = issuedDocuments.filter(doc => 
    doc.letterNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.recipientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.documentTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.verificationToken.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownload = (doc: typeof issuedDocuments[0]) => {
    const req = serviceRequests.find(r => r.id === doc.requestId) || serviceRequests[0];
    const template = letterTemplates.find(t => t.code === doc.templateCode) || letterTemplates[0];

    downloadLetterPdf({
      schoolSettings,
      request: req,
      template,
      letterNumber: doc.letterNumber,
      verificationToken: doc.verificationToken,
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Arsip Digital & Integritas Dokumen</h1>
            <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
              {filteredDocs.length} Dokumen Sah
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Penyimpanan terenkripsi naskah dinas resmi dan e-surat yang telah diterbitkan dengan audit hash SHA-256 dan token keaslian.
          </p>
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nomor surat, nama, token..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Grid of Archived Documents */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDocs.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-xl border border-slate-200 text-slate-400 text-xs">
            Tidak ada dokumen arsip yang sesuai dengan kriteria.
          </div>
        ) : (
          filteredDocs.map(doc => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {doc.letterNumber}
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" /> Aktif & Terverifikasi
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{doc.documentTitle}</h3>
                  <div className="text-xs text-slate-600 flex items-center gap-2 mt-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-800">{doc.recipientName}</span>
                    <span className="text-slate-400">(ID: {doc.recipientIdentifier})</span>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-600 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Token Verifikasi:</span>
                    <span className="font-mono font-bold text-slate-800">{doc.verificationToken}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Tanggal Terbit:</span>
                    <span>{doc.issuedDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Penandatangan:</span>
                    <span className="truncate max-w-[200px]">{doc.signatoryName}</span>
                  </div>
                  <div className="pt-1 border-t border-slate-200/60 font-mono text-[9px] text-slate-400 truncate">
                    Hash: {doc.integrityHash}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 font-mono">
                  {Math.round(doc.fileSizeBytes / 1024)} KB · PDF
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDocForQr(doc)}
                    className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs flex items-center gap-1.5 transition-colors border border-blue-200 cursor-pointer shadow-2xs"
                    title="Lihat QR Code & Tautan Verifikasi Arsip"
                  >
                    <QrCode className="w-3.5 h-3.5 text-blue-600" />
                    <span>QR Code</span>
                  </button>
                  <button
                    onClick={() => handleDownload(doc)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Arsip PDF</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* QR Code Utility Modal for Archived Documents */}
      {selectedDocForQr && (
        <OutgoingLetterQrModal
          letter={selectedDocForQr}
          schoolSettings={schoolSettings}
          onClose={() => setSelectedDocForQr(null)}
          onOpenVerification={(token) => {
            setSelectedDocForQr(null);
            openVerificationWithToken(token);
          }}
        />
      )}

    </div>
  );
};
