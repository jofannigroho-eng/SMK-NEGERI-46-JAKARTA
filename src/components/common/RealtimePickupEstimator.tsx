import React from 'react';
import { 
  Clock, 
  Calendar, 
  CheckCircle2, 
  Building2, 
  FileCheck,
  Info
} from 'lucide-react';
import { ServiceRequest } from '../../types';

interface RealtimePickupEstimatorProps {
  request: ServiceRequest;
  variant?: 'compact' | 'detailed' | 'card';
  className?: string;
}

export const RealtimePickupEstimator: React.FC<RealtimePickupEstimatorProps> = ({
  request,
  variant = 'detailed',
  className = '',
}) => {
  // Parse SLA target date
  const targetDate = new Date(request.slaDueDate || request.createdAt);
  if (isNaN(targetDate.getTime())) {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  targetDate.setHours(13, 0, 0, 0);

  const isIssued = request.status === 'ISSUED';
  const isCompleted = request.status === 'COMPLETED';
  const isRevision = request.status === 'NEEDS_REVISION';

  // Format Target Indonesian Date
  const formattedTargetDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(targetDate);

  // Determine stage percentage
  let progressPct = 25;
  if (['UNDER_REVIEW', 'VERIFIED'].includes(request.status)) progressPct = 50;
  if (['PENDING_APPROVAL', 'APPROVED'].includes(request.status)) progressPct = 75;
  if (isIssued) progressPct = 95;
  if (isCompleted) progressPct = 100;

  // 1. COMPACT VARIANT (for dashboard lists & tables)
  if (variant === 'compact') {
    if (isCompleted) {
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sudah Diambil</span>
        </span>
      );
    }
    if (isIssued) {
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 animate-pulse ${className}`}>
          <FileCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Siap Diambil</span>
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 ${className}`}>
        <Clock className="w-3.5 h-3.5 text-blue-600" />
        <span>Est. Ambil: {formattedTargetDate.split(',')[1]} pk 13:00</span>
      </span>
    );
  }

  // 2. DETAILED / CARD VARIANT
  return (
    <div className={`rounded-2xl border transition-all overflow-hidden shadow-xs ${
      isIssued 
        ? 'bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/50 border-emerald-300 ring-2 ring-emerald-500/20' 
        : isCompleted
        ? 'bg-slate-50 border-slate-200 text-slate-700'
        : isRevision
        ? 'bg-amber-50/80 border-amber-300 text-amber-900'
        : 'bg-gradient-to-br from-blue-50/70 via-white to-slate-50 border-blue-200'
    } ${className}`}>

      {/* Top Banner Status */}
      <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${
        isIssued
          ? 'bg-emerald-600 text-white border-emerald-700'
          : isCompleted
          ? 'bg-slate-800 text-white border-slate-900'
          : isRevision
          ? 'bg-amber-500 text-white border-amber-600'
          : 'bg-blue-600 text-white border-blue-700'
      }`}>
        <div className="flex items-center gap-2">
          {isIssued ? (
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-200 animate-ping" />
          ) : (
            <Clock className="w-4 h-4 text-white/90" />
          )}
          <span className="font-bold text-xs tracking-wide uppercase">
            {isIssued
              ? 'Berkas Siap Diambil Sekarang'
              : isCompleted
              ? 'Berkas Telah Diterima Pemohon'
              : isRevision
              ? 'Proses Tertunda: Perlu Revisi Berkas'
              : 'Estimasi Pengambilan'}
          </span>
        </div>

        <div className="text-[11px] font-medium bg-black/15 px-2.5 py-0.5 rounded-full">
          {isIssued ? 'Loket TU Terbuka' : isCompleted ? 'Selesai 100%' : 'Layanan Mandiri'}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4 text-xs">
        
        {/* Main Estimation Time Block */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
          <div>
            <span className="text-[11px] text-slate-500 font-medium block">
              Berkas Siap Diambil:
            </span>
            <div className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{formattedTargetDate}</span>
              <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                Pk 13:00 WIB
              </span>
            </div>
          </div>

          {isIssued && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Dokumen Telah Ditandatangani & Distempel Basah</span>
            </div>
          )}
        </div>

        {/* Live Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-medium text-slate-600">
            <span>Tahapan Layanan Surat</span>
            <span className="font-bold text-blue-700">{progressPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 rounded-full ${
                isIssued || isCompleted ? 'bg-emerald-500' : 'bg-blue-600'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="grid grid-cols-4 text-[10px] text-slate-400 pt-0.5 text-center">
            <span className="text-blue-700 font-semibold">1. Pengajuan</span>
            <span className={progressPct >= 50 ? 'text-blue-700 font-semibold' : ''}>2. Verifikasi TU</span>
            <span className={progressPct >= 75 ? 'text-blue-700 font-semibold' : ''}>3. TTD Kepsek</span>
            <span className={progressPct >= 95 ? 'text-emerald-700 font-bold' : ''}>4. Siap di Loket</span>
          </div>
        </div>

        {/* Jam Operasional Loket */}
        <div className="p-3 rounded-xl bg-white border border-slate-200/90 flex items-center gap-2.5 shadow-2xs">
          <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
          <div className="text-[11px] text-slate-600">
            <strong className="text-slate-800">Jam Operasional Pelayanan Loket Tata Usaha:</strong> Senin – Jumat: 07:30 – 15:30 WIB
          </div>
        </div>

        {/* Checklist of what to bring */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2 text-[11px] text-slate-600">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Syarat Pengambilan di Loket:</strong> Harap membawa <strong>Kartu Tanda Siswa (KTS) / Kartu Pelajar Asli</strong> dan menyebutkan Nomor Tiket <strong>{request.ticketNumber}</strong> kepada petugas loket Tata Usaha.
          </div>
        </div>

      </div>

    </div>
  );
};
