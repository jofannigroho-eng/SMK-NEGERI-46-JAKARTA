import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  Download, 
  Send, 
  ShieldCheck, 
  User, 
  Check, 
  XCircle, 
  Eye, 
  Sparkles,
  Paperclip
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RequestStatus, ServiceRequest, Attachment } from '../../types';
import { downloadLetterPdf } from '../../utils/pdfGenerator';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { TouchSignatureModal } from '../common/TouchSignatureModal';
import { RealtimePickupEstimator } from '../common/RealtimePickupEstimator';

interface RequestDetailModalProps {
  requestId: string;
  onClose: () => void;
}

export const RequestDetailModal: React.FC<RequestDetailModalProps> = ({ requestId, onClose }) => {
  const { 
    serviceRequests, 
    currentRole, 
    currentUser, 
    schoolSettings, 
    letterTemplates,
    verifyRequestByTU, 
    requestRevision, 
    submitRevision, 
    forwardToApproval, 
    approveRequest, 
    rejectRequest, 
    issueOfficialLetter 
  } = useApp();

  const [revisionInput, setRevisionInput] = useState<string>('');
  const [rejectionInput, setRejectionInput] = useState<string>('');
  const [showRevisionForm, setShowRevisionForm] = useState<boolean>(false);
  const [showRejectionForm, setShowRejectionForm] = useState<boolean>(false);
  const [revisionFile, setRevisionFile] = useState<File | null>(null);
  const [showTouchSignatureModal, setShowTouchSignatureModal] = useState<boolean>(false);

  // Selected attachment to view in full preview modal
  const [viewingAttachment, setViewingAttachment] = useState<Attachment | null>(null);

  const request = serviceRequests.find(r => r.id === requestId);
  if (!request) return null;

  // Strict ownership & role check: users can only view tickets authorized for their role
  const isAuthorized = (() => {
    if (currentRole === 'SISWA') {
      return request.applicantRole === 'SISWA' && 
        (request.applicantId === currentUser.id || request.applicantIdentifier === currentUser.nisn);
    }
    if (currentRole === 'ALUMNI') {
      return request.applicantRole === 'ALUMNI' && 
        (request.applicantId === currentUser.id || request.applicantIdentifier === currentUser.nisn);
    }
    if (currentRole === 'GURU') {
      return request.applicantId === currentUser.id || 
        request.applicantRole === 'GURU' || 
        request.approvals?.some(a => a.approverRole === 'GURU');
    }
    // PETUGAS_TU, KEPALA_SEKOLAH, ADMIN have staff access
    return true;
  })();

  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl border border-slate-200">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Akses Dibatasi</h3>
            <p className="text-xs text-slate-600 leading-relaxed mt-1">
              Demi perlindungan data pribadi dan privasi siswa/alumni (UU PDP), Anda hanya diperbolehkan melihat tiket dan dokumen permohonan milik Anda sendiri.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Tutup & Kembali
          </button>
        </div>
      </div>
    );
  }

  // Timeline stages
  const timelineStages = [
    { label: 'Permohonan Dikirim', statusKey: 'SUBMITTED' },
    { label: 'Pemeriksaan Berkas TU', statusKey: 'UNDER_REVIEW' },
    { label: 'Dokumen Sah / Valid', statusKey: 'VERIFIED' },
    { label: 'Persetujuan Kepsek', statusKey: 'PENDING_APPROVAL' },
    { label: 'E-Surat Resmi Terbit', statusKey: 'COMPLETED' },
  ];

  const getStageIndex = (status: RequestStatus) => {
    switch (status) {
      case 'SUBMITTED': return 0;
      case 'UNDER_REVIEW': return 1;
      case 'NEEDS_REVISION': return 1;
      case 'VERIFIED': return 2;
      case 'PENDING_APPROVAL': return 3;
      case 'APPROVED': return 3;
      case 'ISSUED': return 4;
      case 'COMPLETED': return 4;
      default: return 0;
    }
  };

  const currentStageIndex = getStageIndex(request.status);

  // Download PDF handler
  const handleDownloadPdf = () => {
    const template = letterTemplates.find(t => t.code === 'TPL-KET-AKTIF') || letterTemplates[0];
    downloadLetterPdf({
      schoolSettings,
      request,
      template,
      letterNumber: request.issuedLetterNumber || '421.3/DRAFT/SMKN46-JKT/X/2026',
      verificationToken: request.verificationToken || 'VRF-DEMO-2026',
      principalSignatureDataUrl: request.principalSignatureDataUrl,
    });
  };

  const handleRevisionResubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAtt = [
      {
        name: revisionFile ? revisionFile.name : `Perbaikan_Berkas_${request.applicantName.replace(/\s+/g, '_')}.pdf`,
        sizeBytes: 520000,
        mimeType: 'application/pdf',
        requirementName: 'Dokumen Perbaikan Revisi',
      },
    ];
    submitRevision(request.id, newAtt);
    alert('Berkas perbaikan berhasil dikirimkan kembali ke Tata Usaha!');
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
          
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-xs">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded">
                    {request.ticketNumber}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-800">
                    {request.status}
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">{request.serviceName}</h2>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
            
            {/* 5-STAGE PROCESS TIMELINE (SIMPLIFIED & CLEAR) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                Status Perjalanan Berkas Surat
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                {timelineStages.map((stage, idx) => {
                  const isPassed = currentStageIndex > idx;
                  const isCurrent = currentStageIndex === idx;
                  const isRevision = request.status === 'NEEDS_REVISION' && idx === 1;

                  return (
                    <div 
                      key={stage.label}
                      className={`p-2 rounded-xl border transition-all ${
                        isRevision
                          ? 'border-rose-400 bg-rose-50 text-rose-900 font-bold'
                          : isCurrent
                          ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold shadow-xs'
                          : isPassed
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 font-medium'
                          : 'border-slate-200 bg-white text-slate-400'
                      }`}
                    >
                      <div className="flex justify-center mb-1">
                        {isRevision ? (
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                        ) : isPassed ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : isCurrent ? (
                          <Clock className="w-4 h-4 text-blue-600" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-300 text-[10px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] leading-tight">{stage.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* REAL-TIME PICKUP ESTIMATION (LIVE SLA & LOKET INFO) */}
            <RealtimePickupEstimator 
              request={request} 
              variant="detailed"
            />

            {/* ISSUED DOCUMENT QR CARD (If Completed) */}
            {request.issuedLetterNumber && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>E-Surat Resmi Ber-QR Siap Diunduh</span>
                  </div>
                  <div className="font-mono text-sm font-extrabold text-emerald-950">
                    {request.issuedLetterNumber}
                  </div>
                  <div className="text-[11px] text-emerald-700">
                    Token Verifikasi Keaslian: <strong className="font-mono bg-white/70 px-1.5 py-0.5 rounded border border-emerald-300">{request.verificationToken}</strong>
                  </div>
                </div>

                <button
                  onClick={handleDownloadPdf}
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh E-Surat PDF</span>
                </button>
              </div>
            )}

            {/* REVISION NOTICE (If Needs Revision) */}
            {request.status === 'NEEDS_REVISION' && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 space-y-3">
                <div className="flex items-center gap-2 font-bold text-xs text-rose-800">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>Catatan Perbaikan dari Petugas Tata Usaha:</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-rose-200 font-semibold text-slate-800">
                  "{request.revisionNotes}"
                </div>

                {/* Form to re-upload for applicant */}
                {(currentRole === 'SISWA' || currentRole === 'ALUMNI' || currentRole === 'ADMIN') && (
                  <form onSubmit={handleRevisionResubmit} className="space-y-2 pt-1">
                    <label className="block text-[11px] font-bold text-rose-900">
                      Pilih Berkas Pengganti yang Sudah Diperbaiki:
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="file"
                        onChange={(e) => setRevisionFile(e.target.files?.[0] || null)}
                        className="text-xs text-slate-600 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                      />
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs"
                      >
                        Kirim Berkas Perbaikan
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* REQUIREMENT 4: DOKUMEN PERSYARATAN TERLAMPIR HARUS BISA TERLIHAT */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                  <span>Dokumen Persyaratan Terlampir ({request.attachments.length})</span>
                </div>
                <span className="text-[10px] text-slate-400">Klik "Lihat Dokumen" untuk melihat isi berkas</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {request.attachments.map(att => (
                  <div 
                    key={att.id} 
                    className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-all flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-xs truncate">{att.name}</div>
                        <div className="text-[10px] text-slate-500">
                          {att.requirementName} · {Math.round(att.sizeBytes / 1024)} KB
                        </div>
                      </div>
                    </div>

                    {/* PROMINENT BUTTON TO VIEW DOCUMENT CONTENTS */}
                    <button
                      type="button"
                      onClick={() => setViewingAttachment(att)}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs shrink-0"
                      title="Lihat Pratinjau Dokumen Ini"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* APPLICANT INFO & FORM VALUES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <div className="font-bold text-slate-700 mb-1">Identitas Pemohon:</div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Nama:</span>
                  <span className="font-bold text-slate-900">{request.applicantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">NISN / Identitas:</span>
                  <span className="font-mono text-slate-800">{request.applicantIdentifier}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kelas / Status:</span>
                  <span className="text-slate-800">{request.applicantClassOrYear}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <div className="font-bold text-slate-700 mb-1">Data Isian Surat:</div>
                {Object.entries(request.formValues).slice(0, 3).map(([key, val]) => (
                  <div key={key} className="flex justify-between gap-2">
                    <span className="text-slate-500 capitalize">{key.replace(/_/g, ' ')}:</span>
                    <span className="font-semibold text-slate-800 text-right truncate max-w-[180px]">{val}</span>
                  </div>
                ))}
              </div>

            </div>

            {/* ROLE ACTION CONTROLS */}
            <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
              <div className="text-xs font-bold flex items-center justify-between">
                <span>Tindakan ({currentRole})</span>
                <span className="text-[10px] text-slate-400 font-mono">Status: {request.status}</span>
              </div>

              {/* PETUGAS TU ACTIONS */}
              {(currentRole === 'PETUGAS_TU' || currentRole === 'ADMIN') && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {(request.status === 'SUBMITTED' || request.status === 'UNDER_REVIEW') && (
                    <button
                      onClick={() => verifyRequestByTU(request.id, 'Berkas lengkap dan sah')}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verifikasi Berkas Sah</span>
                    </button>
                  )}

                  {(request.status === 'SUBMITTED' || request.status === 'UNDER_REVIEW') && !showRevisionForm && (
                    <button
                      onClick={() => setShowRevisionForm(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-4 h-4" />
                      <span>Minta Revisi Berkas</span>
                    </button>
                  )}

                  {request.status === 'VERIFIED' && (
                    <button
                      onClick={() => forwardToApproval(request.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      <span>Ajukan TTD Kepsek</span>
                    </button>
                  )}

                  {request.status === 'APPROVED' && (
                    <button
                      onClick={() => issueOfficialLetter(request.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Terbitkan Nomor Surat Resmi & Token QR</span>
                    </button>
                  )}
                </div>
              )}

              {/* KEPALA SEKOLAH / GURU ACTIONS */}
              {(currentRole === 'KEPALA_SEKOLAH' || currentRole === 'GURU' || currentRole === 'ADMIN') && request.status === 'PENDING_APPROVAL' && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowTouchSignatureModal(true)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Setujui & Tanda Tangan Manual (Sentuh Layar)</span>
                  </button>

                  {!showRejectionForm && (
                    <button
                      onClick={() => setShowRejectionForm(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Tolak Permohonan</span>
                    </button>
                  )}
                </div>
              )}

              {/* Revision Input Box */}
              {showRevisionForm && (
                <div className="p-3 bg-slate-800 rounded-xl space-y-2 border border-slate-700">
                  <label className="block text-[11px] font-bold text-slate-200">
                    Alasan Perbaikan Berkas yang Harus Diperbaiki Pemohon:
                  </label>
                  <textarea
                    rows={2}
                    value={revisionInput}
                    onChange={(e) => setRevisionInput(e.target.value)}
                    placeholder="Contoh: Lampiran Kartu Keluarga buram, harap foto ulang yang jelas..."
                    className="w-full p-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-100"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setShowRevisionForm(false)}
                      className="px-3 py-1 text-slate-300 text-xs"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => {
                        if (!revisionInput.trim()) return;
                        requestRevision(request.id, revisionInput);
                        setShowRevisionForm(false);
                      }}
                      className="px-3.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-xs"
                    >
                      Kirim Permintaan Revisi
                    </button>
                  </div>
                </div>
              )}

              {/* Rejection Input Box */}
              {showRejectionForm && (
                <div className="p-3 bg-slate-800 rounded-xl space-y-2 border border-slate-700">
                  <label className="block text-[11px] font-bold text-slate-200">
                    Alasan Penolakan Permohonan:
                  </label>
                  <textarea
                    rows={2}
                    value={rejectionInput}
                    onChange={(e) => setRejectionInput(e.target.value)}
                    placeholder="Contoh: Data tidak sesuai dengan buku induk sekolah..."
                    className="w-full p-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-100"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setShowRejectionForm(false)}
                      className="px-3 py-1 text-slate-300 text-xs"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => {
                        if (!rejectionInput.trim()) return;
                        rejectRequest(request.id, rejectionInput);
                        setShowRejectionForm(false);
                      }}
                      className="px-3.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-xs"
                    >
                      Konfirmasi Tolak
                    </button>
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>
      </div>

      {/* FULL DOCUMENT PREVIEW MODAL */}
      {viewingAttachment && (
        <DocumentViewerModal
          attachment={viewingAttachment}
          applicantName={request.applicantName}
          onClose={() => setViewingAttachment(null)}
        />
      )}

      {/* TOUCH SIGNATURE MODAL: TANDA TANGAN MANUAL SENTUH TANGAN KEPSEK */}
      {showTouchSignatureModal && (
        <TouchSignatureModal
          title="Tanda Tangan Manual Kepala Sekolah"
          signatoryName={schoolSettings.principalName}
          signatoryNip={schoolSettings.principalNip}
          documentTitle={request.serviceName}
          documentNumber={request.ticketNumber}
          onClose={() => setShowTouchSignatureModal(false)}
          onSaveSignature={(sigDataUrl) => {
            approveRequest(
              request.id,
              'Disetujui dan disahkan dengan tanda tangan manual basah Kepala Sekolah',
              sigDataUrl
            );
            setShowTouchSignatureModal(false);
          }}
        />
      )}
    </>
  );
};
