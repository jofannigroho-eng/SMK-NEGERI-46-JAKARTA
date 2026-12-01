import React from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ArrowRight,
  ShieldAlert,
  Eye,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RequestStatus } from '../../types';
import { RealtimePickupEstimator } from '../common/RealtimePickupEstimator';
import { PushNotificationCard } from '../common/PushNotificationCard';
import { LetterSummaryChartCard } from './LetterSummaryChartCard';

export const MainDashboard: React.FC = () => {
  const {
    currentRole,
    currentUser,
    serviceRequests,
    setSelectedRequestId,
    setActiveNavTab,
    schoolSettings,
  } = useApp();

  const isRegularUser = currentRole === 'SISWA' || currentRole === 'ALUMNI';

  // 2. STRICT USER REQUEST FILTERING
  const myRequests = serviceRequests.filter(r => {
    if (currentRole === 'SISWA') {
      return r.applicantRole === 'SISWA' && (r.applicantId === currentUser.id || r.applicantIdentifier === currentUser.nisn);
    }
    if (currentRole === 'ALUMNI') {
      return r.applicantRole === 'ALUMNI' && (r.applicantId === currentUser.id || r.applicantIdentifier === currentUser.nisn);
    }
    if (currentRole === 'GURU') {
      return r.applicantId === currentUser.id || r.applicantRole === 'GURU';
    }
    return true;
  });

  // Calculate stats for regular user
  const myInProgress = myRequests.filter(r => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW' || r.status === 'VERIFIED' || r.status === 'PENDING_APPROVAL').length;
  const myNeedsRevision = myRequests.filter(r => r.status === 'NEEDS_REVISION').length;
  const myCompleted = myRequests.filter(r => r.status === 'COMPLETED' || r.status === 'ISSUED').length;

  // Administrative metrics for staff
  const totalRequests = serviceRequests.length;
  const pendingVerification = serviceRequests.filter(r => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW').length;
  const pendingApproval = serviceRequests.filter(r => r.status === 'PENDING_APPROVAL').length;
  const totalCompleted = serviceRequests.filter(r => r.status === 'COMPLETED' || r.status === 'ISSUED').length;
  const staffInProgress = pendingVerification + pendingApproval;

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'COMPLETED':
      case 'ISSUED':
        return 'text-emerald-700 bg-emerald-50 border-emerald-300';
      case 'APPROVED':
      case 'VERIFIED':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'PENDING_APPROVAL':
        return 'text-amber-700 bg-amber-50 border-amber-300';
      case 'UNDER_REVIEW':
      case 'SUBMITTED':
        return 'text-indigo-700 bg-indigo-50 border-indigo-200';
      case 'NEEDS_REVISION':
        return 'text-rose-700 bg-rose-50 border-rose-300';
      case 'REJECTED':
      case 'CANCELLED':
        return 'text-slate-600 bg-slate-100 border-slate-300';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  const getStatusLabel = (status: RequestStatus) => {
    const map: Record<RequestStatus, string> = {
      DRAFT: 'Draf',
      SUBMITTED: 'Terkirim',
      UNDER_REVIEW: 'Sedang Diperiksa TU',
      NEEDS_REVISION: 'Perlu Revisi Dokumen',
      VERIFIED: 'Berkas Sah / Lengkap',
      PENDING_APPROVAL: 'Menunggu Pengesahan Kepsek',
      APPROVED: 'Disetujui',
      REJECTED: 'Ditolak',
      ISSUED: 'Surat Terbit (Ada QR)',
      COMPLETED: 'Selesai / Terbit',
      CANCELLED: 'Dibatalkan',
    };
    return map[status] || status;
  };

  // =========================================================================
  // VIEW FOR SISWA & ALUMNI (ULTRA SIMPLE, INTUITIVE & UNCONFUSING)
  // =========================================================================
  if (isRegularUser) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        
        {/* Friendly Welcome Card */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              {currentRole === 'SISWA' ? 'Portal Siswa Aktif' : 'Portal Alumni Resmi'}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              Halo, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {currentUser.nisn ? (
                <span className="font-mono tabular-nums">NISN: {currentUser.nisn}</span>
              ) : (
                ''
              )}{' '}
              · {currentUser.classOrGradYear}
            </p>
          </div>

          <button
            onClick={() => setActiveNavTab('pengajuan-baru')}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Ajukan Surat Baru</span>
          </button>
        </div>

        {/* Revision Alert If Exists */}
        {myNeedsRevision > 0 && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-bold text-rose-900">Ada Berkas Memerlukan Perbaikan / Revisi!</div>
                <p className="text-xs text-rose-700 mt-0.5">
                  Petugas Tata Usaha meminta Anda untuk mengunggah ulang dokumen yang jelas.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveNavTab('service-desk')}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shrink-0 cursor-pointer"
            >
              Perbaiki Sekarang
            </button>
          </div>
        )}

        {/* Web Push Notification Activation / Status Card */}
        <PushNotificationCard variant="banner" />

        {/* 3 Simple Status Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium block">Sedang Diproses</span>
              <span className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1 block tabular-nums">
                {myInProgress}
              </span>
              <span className="text-[10px] sm:text-[11px] text-blue-600 font-medium block truncate">Pemeriksaan TU</span>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium block">Perlu Perbaikan</span>
              <span className="font-display text-xl sm:text-2xl font-bold text-rose-600 mt-1 block tabular-nums">
                {myNeedsRevision}
              </span>
              <span className="text-[10px] sm:text-[11px] text-rose-600 font-medium block truncate">Revisi lampiran</span>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-rose-50 text-rose-600 shrink-0">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium block">Surat Siap Diunduh</span>
              <span className="font-display text-xl sm:text-2xl font-bold text-emerald-600 mt-1 block tabular-nums">
                {myCompleted}
              </span>
              <span className="text-[10px] sm:text-[11px] text-emerald-600 font-medium block truncate">E-Surat resmi ber-QR</span>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        </div>

        {/* Visualisasi Ringkasan Surat Siswa Menggunakan Grafik Sederhana */}
        <LetterSummaryChartCard
          title="Visualisasi Data Surat Anda"
          subtitle="Grafik perbandingan jumlah surat diajukan/masuk, surat dalam proses verifikasi, dan surat terbit"
          suratMasuk={myRequests.length}
          sedangDiproses={myInProgress}
          sudahTerverifikasi={myCompleted}
        />

        {/* List of Student's/Alumni's Recent Requests */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Permohonan Surat Saya</h2>
              <p className="text-xs text-slate-500">Status langsung surat yang Anda ajukan</p>
            </div>
            <button
              onClick={() => setActiveNavTab('service-desk')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Semua Riwayat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {myRequests.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p>Anda belum memiliki permohonan surat aktif.</p>
                <button
                  onClick={() => setActiveNavTab('pengajuan-baru')}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 inline-block mt-2"
                >
                  Ajukan Surat Pertama Anda
                </button>
              </div>
            ) : (
              myRequests.map(req => {
                const isCompleted = req.status === 'COMPLETED' || req.status === 'ISSUED';
                const isRevision = req.status === 'NEEDS_REVISION';

                return (
                  <div
                    key={req.id}
                    onClick={() => setSelectedRequestId(req.id)}
                    className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                          {req.ticketNumber}
                        </span>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(req.status)}`}>
                          {getStatusLabel(req.status)}
                        </span>
                        <RealtimePickupEstimator request={req} variant="compact" />
                      </div>
                      <div className="text-xs font-bold text-slate-900">{req.serviceName}</div>
                      <div className="text-[11px] text-slate-500">
                        Diajukan pada {req.createdAt.substring(0, 10)} · Tenggat: {req.slaDueDate.substring(0, 10)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRequestId(req.id);
                        }}
                        className={`w-full sm:w-auto justify-center px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isCompleted
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : isRevision
                            ? 'bg-rose-600 hover:bg-rose-700 text-white'
                            : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isCompleted ? 'Unduh E-Surat' : isRevision ? 'Perbaiki' : 'Lihat Detail'}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    );
  }

  // =========================================================================
  // VIEW FOR STAFF (PETUGAS TU, KEPALA SEKOLAH, GURU, ADMIN)
  // =========================================================================
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Top Banner Greeting */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300 mb-1">
            {currentRole.replace('_', ' ')} · {schoolSettings.name}
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            Dashboard Pelayanan — {currentUser.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {currentRole === 'PETUGAS_TU' && 'Kelola antrean verifikasi berkas dan penomoran resmi surat dinas.'}
            {currentRole === 'KEPALA_SEKOLAH' && 'Pengesahan tanda tangan elektronik pimpinan dan lembar disposisi.'}
            {currentRole === 'GURU' && 'Verifikasi rekomendasi dan izin kegiatan siswa bimbingan.'}
            {currentRole === 'ADMIN' && 'Tata kelola sistem administrasi, pengguna, dan audit trail.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {currentRole === 'PETUGAS_TU' && (
            <button
              onClick={() => setActiveNavTab('antrean-verifikasi')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              Proses Antrean TU ({pendingVerification})
            </button>
          )}
          {currentRole === 'KEPALA_SEKOLAH' && (
            <button
              onClick={() => setActiveNavTab('inbox-persetujuan')}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              Inbox Tanda Tangan ({pendingApproval})
            </button>
          )}
        </div>
      </div>

      {/* 4 Clean Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">Total Permohonan</span>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">{totalRequests}</div>
          <p className="text-[11px] text-slate-400 mt-1">Seluruh layanan sekolah</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">Menunggu Verifikasi TU</span>
          <div className="font-display text-2xl font-bold text-blue-600 mt-1 tabular-nums">{pendingVerification}</div>
          <p className="text-[11px] text-slate-400 mt-1">Pemeriksaan berkas</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">Menunggu TTD Kepsek</span>
          <div className="font-display text-2xl font-bold text-amber-600 mt-1 tabular-nums">{pendingApproval}</div>
          <p className="text-[11px] text-slate-400 mt-1">Persetujuan pimpinan</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">Surat Resmi Terbit</span>
          <div className="font-display text-2xl font-bold text-emerald-600 mt-1 tabular-nums">{totalCompleted}</div>
          <p className="text-[11px] text-slate-400 mt-1">Ber-QR Code sah</p>
        </div>
      </div>

      {/* Visualisasi Ringkasan Surat Sekolah Menggunakan Komponen Grafik Sederhana */}
      <LetterSummaryChartCard
        title="Visualisasi Data Persuratan Sekolah"
        subtitle="Grafik ringkasan perbandingan surat masuk, surat yang sedang diproses, dan surat yang sudah terverifikasi resmi"
        suratMasuk={totalRequests}
        sedangDiproses={staffInProgress}
        sudahTerverifikasi={totalCompleted}
      />

      {/* Staff Recent Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Antrean Kerja Terkini</h2>
            <p className="text-xs text-slate-500">Permohonan terbaru yang masuk ke sistem sekolah</p>
          </div>
          <button
            onClick={() => setActiveNavTab('service-desk')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>Buka Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {serviceRequests.slice(0, 5).map(req => (
            <div
              key={req.id}
              onClick={() => setSelectedRequestId(req.id)}
              className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-blue-700">{req.ticketNumber}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(req.status)}`}>
                    {getStatusLabel(req.status)}
                  </span>
                </div>
                <div className="font-semibold text-slate-900">{req.serviceName}</div>
                <div className="text-slate-500 text-[11px]">
                  Pemohon: {req.applicantName} ({req.applicantClassOrYear}) · SLA: {req.slaDueDate.substring(0, 10)}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedRequestId(req.id);
                }}
                className="w-full sm:w-auto justify-center px-3 py-2 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Buka</span>
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
