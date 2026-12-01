import React, { useState } from 'react';
import { 
  CheckSquare, 
  Clock, 
  Eye, 
  CheckCircle2, 
  FileText,
  Paperclip
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Attachment } from '../../types';
import { DocumentViewerModal } from '../common/DocumentViewerModal';

export const AntreanVerifikasiTUView: React.FC = () => {
  const { serviceRequests, setSelectedRequestId, verifyRequestByTU, forwardToApproval, issueOfficialLetter } = useApp();
  const [selectedAttachmentToView, setSelectedAttachmentToView] = useState<{ attachment: Attachment; applicantName: string } | null>(null);

  const tuQueue = serviceRequests.filter(r => 
    r.status === 'SUBMITTED' || 
    r.status === 'UNDER_REVIEW' || 
    r.status === 'NEEDS_REVISION' || 
    r.status === 'VERIFIED' ||
    r.status === 'APPROVED'
  );

  return (
    <>
      <div className="space-y-6 max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Antrean Verifikasi Berkas (Tata Usaha)</h1>
              <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                {tuQueue.length} Berkas
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Periksa lampiran persyaratan pemohon, validasi keabsahan dokumen, dan teruskan untuk pengesahan pimpinan.
            </p>
          </div>
        </div>

        {/* Queue Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">No. Tiket</th>
                  <th className="py-3 px-4">Layanan & Pemohon</th>
                  <th className="py-3 px-4">Status & Tahap</th>
                  <th className="py-3 px-4">Berkas Lampiran</th>
                  <th className="py-3 px-4">Tenggat SLA</th>
                  <th className="py-3 px-4 text-right">Tindakan TU</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {tuQueue.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      Tidak ada antrean pemeriksaan berkas saat ini.
                    </td>
                  </tr>
                ) : (
                  tuQueue.map(req => (
                    <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                      
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-700 whitespace-nowrap">
                        {req.ticketNumber}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{req.serviceName}</div>
                        <div className="text-[11px] text-slate-500">
                          {req.applicantName} ({req.applicantClassOrYear})
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          req.status === 'VERIFIED' ? 'bg-blue-100 text-blue-800' :
                          req.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                          req.status === 'NEEDS_REVISION' ? 'bg-rose-100 text-rose-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {req.status}
                        </span>
                      </td>

                      {/* Requirement 4: Attachment preview button */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {req.attachments.map(att => (
                            <button
                              key={att.id}
                              type="button"
                              onClick={() => setSelectedAttachmentToView({ attachment: att, applicantName: req.applicantName })}
                              className="px-2 py-0.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-semibold text-[10px] flex items-center gap-1 transition-colors"
                              title={`Klik untuk melihat dokumen: ${att.name}`}
                            >
                              <Paperclip className="w-3 h-3 text-blue-500" />
                              <span className="truncate max-w-[100px]">{att.name}</span>
                              <Eye className="w-2.5 h-2.5 opacity-70" />
                            </button>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-1 font-medium">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{req.slaDueDate.substring(0, 10)}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          <button
                            onClick={() => setSelectedRequestId(req.id)}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                          >
                            <Eye className="w-3.5 h-3.5 inline mr-1" />
                            Detail
                          </button>

                          {(req.status === 'SUBMITTED' || req.status === 'UNDER_REVIEW') && (
                            <button
                              onClick={() => verifyRequestByTU(req.id, 'Berkas diverifikasi langsung dari antrean TU')}
                              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                            >
                              Verifikasi Sah
                            </button>
                          )}

                          {req.status === 'VERIFIED' && (
                            <button
                              onClick={() => forwardToApproval(req.id)}
                              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs"
                            >
                              Kirim ke Kepsek
                            </button>
                          )}

                          {req.status === 'APPROVED' && (
                            <button
                              onClick={() => issueOfficialLetter(req.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                            >
                              Terbitkan Surat
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Document Viewer Modal */}
      {selectedAttachmentToView && (
        <DocumentViewerModal
          attachment={selectedAttachmentToView.attachment}
          applicantName={selectedAttachmentToView.applicantName}
          onClose={() => setSelectedAttachmentToView(null)}
        />
      )}
    </>
  );
};
