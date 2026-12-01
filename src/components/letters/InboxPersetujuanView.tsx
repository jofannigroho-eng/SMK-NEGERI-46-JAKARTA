import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  FileCheck, 
  Eye, 
  User, 
  Calendar, 
  ShieldCheck,
  AlertCircle,
  PenTool
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TouchSignatureModal } from '../common/TouchSignatureModal';

export const InboxPersetujuanView: React.FC = () => {
  const { serviceRequests, setSelectedRequestId, currentRole, approveRequest, schoolSettings } = useApp();

  const [signingRequest, setSigningRequest] = useState<typeof serviceRequests[0] | null>(null);

  const pendingApprovals = serviceRequests.filter(r => r.status === 'PENDING_APPROVAL');

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Inbox Persetujuan Pimpinan</h1>
            <span className="text-xs font-mono font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
              {pendingApprovals.length} Menunggu Tanda Tangan
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Daftar permohonan surat yang telah diverifikasi kelengkapan berkasnya oleh Tata Usaha dan membutuhkan pengesahan tanda tangan manual Kepala Sekolah / Guru.
          </p>
        </div>
      </div>

      {/* Grid of Pending Approvals */}
      {pendingApprovals.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Semua Persetujuan Telah Selesai</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Tidak ada dokumen yang sedang tertahan menunggu tanda tangan pimpinan saat ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingApprovals.map(req => (
            <div 
              key={req.id} 
              className="bg-white rounded-xl border border-amber-200/90 shadow-xs hover:shadow-md transition-shadow p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {req.ticketNumber}
                  </span>
                  <span className="text-amber-700 bg-amber-50 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Menunggu TTD
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{req.serviceName}</h3>
                  <div className="text-xs text-slate-600 flex items-center gap-2 mt-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-medium">{req.applicantName}</span>
                    <span className="text-slate-400">({req.applicantClassOrYear})</span>
                  </div>
                </div>

                {/* Requirements check status */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[11px] text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-700">Verifikasi Berkas TU:</div>
                  <div className="text-emerald-700 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Berkas lengkap & sah sesuai Dapodik
                  </div>
                  {req.formValues['keperluan'] && (
                    <div className="text-slate-500 truncate">
                      Keperluan: "{req.formValues['keperluan']}"
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedRequestId(req.id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Periksa Draft</span>
                </button>

                {(currentRole === 'KEPALA_SEKOLAH' || currentRole === 'ADMIN' || currentRole === 'GURU') && (
                  <button
                    type="button"
                    onClick={() => setSigningRequest(req)}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>Sentuh TTD Manual</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TOUCH SIGNATURE MODAL: TANDA TANGAN SENTUH TANGAN KEPSEK */}
      {signingRequest && (
        <TouchSignatureModal
          title="Tanda Tangan Manual Kepala Sekolah"
          signatoryName={schoolSettings.principalName}
          signatoryNip={schoolSettings.principalNip}
          documentTitle={signingRequest.serviceName}
          documentNumber={signingRequest.ticketNumber}
          onClose={() => setSigningRequest(null)}
          onSaveSignature={(signatureDataUrl) => {
            approveRequest(
              signingRequest.id,
              'Disetujui dan disahkan dengan tanda tangan manual basah Kepala Sekolah',
              signatureDataUrl
            );
            setSigningRequest(null);
          }}
        />
      )}

    </div>
  );
};
