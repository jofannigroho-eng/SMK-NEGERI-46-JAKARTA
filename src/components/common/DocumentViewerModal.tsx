import React from 'react';
import { 
  X, 
  Download, 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Building2, 
  ExternalLink,
  ZoomIn,
  Eye
} from 'lucide-react';
import { Attachment } from '../../types';
import { getDocumentPreviewDetails } from '../../utils/documentPreviewHelper';
import { SchoolLogo } from './SchoolLogo';

interface DocumentViewerModalProps {
  attachment: Attachment;
  applicantName?: string;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  attachment,
  applicantName = 'Ahmad Fadhil Pratama',
  onClose,
}) => {
  const preview = getDocumentPreviewDetails(attachment.name, attachment.requirementName, applicantName);

  const handleDownloadMock = () => {
    // Generate a simple text/json/blob download for user convenience
    const content = `DOKUMEN TERVERIFIKASI SCHOOLSERVE
====================================
Judul: ${preview.title}
Instansi: ${preview.issuer}
Nomor Dokumen: ${preview.number || '-'}
Nama Pemilik: ${preview.holderName}
Nama Berkas: ${attachment.name}
Ukuran: ${Math.round(attachment.sizeBytes / 1024)} KB
Hash Integritas: ${attachment.hash}
Waktu Unggah: ${attachment.uploadTime}
====================================
Rincian:
${preview.details.map(d => `${d.label}: ${d.value}`).join('\n')}
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Salinan_${attachment.name.replace(/\.[^/.]+$/, '')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
        
        {/* Modal Top Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600 text-white">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-white">Pratinjau Dokumen Lampiran</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded border border-emerald-400/30">
                  {attachment.verified ? 'Terverifikasi Sah' : 'Siap Diperiksa'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate max-w-sm sm:max-w-md">
                {attachment.name} ({Math.round(attachment.sizeBytes / 1024)} KB)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadMock}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Unduh Salinan Berkas"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Viewer Body */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-100/70 space-y-4">
          
          {/* Rendered Document Sheet */}
          <div className="bg-white rounded-xl border border-slate-300 shadow-md p-6 sm:p-8 space-y-6 relative overflow-hidden">
            
            {/* Watermark in background */}
            <div className="absolute inset-0 flex items-center justify-center opacity-4 pointer-events-none select-none">
              <span className="text-6xl font-black rotate-[-25deg] text-slate-900 tracking-widest uppercase">
                SCHOOLSERVE
              </span>
            </div>

            {/* Document Header */}
            <div className="text-center border-b-2 border-slate-900 pb-4 space-y-2">
              <div className="flex justify-center">
                <SchoolLogo size={44} />
              </div>
              <div className="text-[10px] tracking-wider uppercase font-semibold text-slate-500">
                {preview.issuer}
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {preview.title}
              </h2>
              {preview.number && (
                <div className="text-xs font-mono font-bold text-blue-700">
                  {preview.number}
                </div>
              )}
            </div>

            {/* Document Detail Key-Values */}
            <div className="space-y-2.5 text-xs">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Rincian Isi Dokumen Persyaratan:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {preview.details.map((item, idx) => (
                  <div key={idx} className="border-b border-slate-100 pb-1.5">
                    <span className="text-slate-500 text-[11px] block">{item.label}</span>
                    <span className="font-bold text-slate-900 text-xs">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Seal & Sign-off Stamp */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <div className="w-10 h-10 rounded-full border-2 border-dashed border-red-500 flex items-center justify-center p-1 text-center shrink-0">
                  <span className="text-[7px] font-bold text-red-600 leading-tight">CAP BASAH RESMI</span>
                </div>
                <div>
                  <div className="font-bold text-slate-800 text-[11px]">{preview.sealText || 'TERVERIFIKASI SAH'}</div>
                  <div className="text-[10px] text-slate-400">Pencocokan Arsip Digital Sekolah</div>
                </div>
              </div>

              <div className="text-right text-[10px] text-slate-500">
                <span className="font-mono text-[9px] block">Hash SHA-256:</span>
                <span className="font-mono text-[9px] text-slate-400 block max-w-[200px] truncate">
                  {attachment.hash}
                </span>
              </div>
            </div>

            {/* Bottom note */}
            {preview.notes && (
              <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-100 text-[11px] text-blue-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span className="leading-snug">{preview.notes}</span>
              </div>
            )}

          </div>

          {/* Metadata Footer */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Diunggah pada: {attachment.uploadTime}</span>
            <span>MIME: {attachment.mimeType}</span>
          </div>

        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Dokumen ini diarsipkan secara digital di SchoolServe.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
          >
            Tutup Pratinjau
          </button>
        </div>

      </div>
    </div>
  );
};
