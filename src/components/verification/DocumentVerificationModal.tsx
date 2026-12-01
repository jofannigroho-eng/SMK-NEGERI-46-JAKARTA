import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileText, 
  QrCode,
  Calendar,
  User,
  Hash,
  Download
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IssuedDocument } from '../../types';
import { downloadLetterPdf } from '../../utils/pdfGenerator';

interface DocumentVerificationModalProps {
  onClose: () => void;
  initialToken?: string;
}

export const DocumentVerificationModal: React.FC<DocumentVerificationModalProps> = ({ onClose, initialToken }) => {
  const { 
    verifyDocumentByToken,
    verifyDocumentByTokenAsync,
    issuedDocuments, 
    schoolSettings, 
    serviceRequests, 
    letterTemplates,
    verificationModalToken,
    setVerificationModalToken
  } = useApp();
  
  const effectiveInitial = initialToken || verificationModalToken || 'VRF-982A-C71F-2026';
  const [tokenInput, setTokenInput] = useState(effectiveInitial);
  const [searched, setSearched] = useState(false);
  const [verifiedDoc, setVerifiedDoc] = useState<IssuedDocument | undefined>(undefined);

  useEffect(() => {
    if (initialToken || verificationModalToken) {
      const targetToken = (initialToken || verificationModalToken)!.trim();
      setTokenInput(targetToken);
      const localResult = verifyDocumentByToken(targetToken);
      setVerifiedDoc(localResult);
      setSearched(true);
      void verifyDocumentByTokenAsync(targetToken).then((remote) => {
        if (remote) setVerifiedDoc(remote);
      });
    }
  }, [initialToken, verificationModalToken]);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!tokenInput.trim()) return;

    const result = await verifyDocumentByTokenAsync(tokenInput);
    setVerifiedDoc(result);
    setSearched(true);
  };

  const handleDownload = (doc: IssuedDocument) => {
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
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden border border-slate-200 shadow-2xl flex flex-col">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Verifikasi Keaslian E-Surat Digital</h2>
              <p className="text-[11px] text-slate-500">Portal Publik Validasi Dokumen Resmi Sekolah</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          
          <div className="text-[11px] text-slate-600 leading-relaxed">
            Masukkan Token Verifikasi yang tertera di bagian footer surat resmi, atau masukkan token dari hasil scan QR code pada dokumen fisik.
          </div>

          {/* Token Search Input */}
          <form onSubmit={handleVerify} className="space-y-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Contoh: VRF-982A-C71F-2026"
                value={tokenInput}
                onChange={e => setTokenInput(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                required
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {/* Quick sample chips */}
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                <span>Coba token demo:</span>
                {issuedDocuments.slice(0, 2).map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setTokenInput(d.verificationToken);
                      setVerifiedDoc(d);
                      setSearched(true);
                    }}
                    className="font-mono text-blue-600 underline hover:text-blue-800"
                  >
                    {d.verificationToken}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Cek Keabsahan</span>
              </button>
            </div>
          </form>

          {/* Verification Result Card */}
          {searched && (
            <div className="pt-2">
              {verifiedDoc ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-xs text-emerald-800">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>DOKUMEN DINAS SAH & TERDAFTAR SECARA RESMI</span>
                  </div>

                  <div className="space-y-1.5 bg-white p-3 rounded-lg border border-emerald-200 text-[11px] text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Nomor Surat:</span>
                      <span className="font-mono font-bold text-slate-900">{verifiedDoc.letterNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Jenis Dokumen:</span>
                      <span className="font-semibold text-slate-800">{verifiedDoc.documentTitle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Penerima / Pemilik:</span>
                      <span className="font-medium text-slate-800">{verifiedDoc.recipientName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tanggal Terbit:</span>
                      <span className="text-slate-800">{verifiedDoc.issuedDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Penandatangan:</span>
                      <span className="text-slate-800">{verifiedDoc.signatoryName}</span>
                    </div>
                    <div className="pt-1 border-t border-slate-100 flex justify-between font-mono text-[9px] text-slate-400">
                      <span>Hash Audit:</span>
                      <span>{verifiedDoc.integrityHash.substring(0, 24)}...</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-emerald-800 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Dokumen ini sesuai UU ITE Pasal 11 dan UU Pelindungan Data Pribadi (UU PDP).</span>
                  </div>

                  <button
                    onClick={() => handleDownload(verifiedDoc)}
                    className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh Salinan Dokumen PDF Resmi</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-rose-700">
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>DOKUMEN TIDAK DITEMUKAN ATAU KODE TIDAK VALID</span>
                  </div>
                  <p className="text-[11px] text-rose-700 leading-relaxed">
                    Token yang dimasukkan tidak cocok dengan naskah dinas resmi mana pun yang pernah diterbitkan oleh sistem SchoolServe {schoolSettings.name}. Harap periksa kembali ejaan token Anda.
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
