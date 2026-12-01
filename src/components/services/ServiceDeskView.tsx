import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  ArrowUpDown, 
  FileText,
  User,
  Plus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RequestStatus, ServiceRequest } from '../../types';
import { RealtimePickupEstimator } from '../common/RealtimePickupEstimator';

export const ServiceDeskView: React.FC = () => {
  const { serviceRequests, setSelectedRequestId, currentRole, currentUser, setActiveNavTab } = useApp();
  
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 2. STRICT USER-SPECIFIC TICKET FILTERING (PRIVACY & OWNERSHIP)
  const visibleRequests = serviceRequests.filter(req => {
    if (currentRole === 'SISWA') {
      // Siswa only sees their own requests
      return req.applicantRole === 'SISWA' && 
        (req.applicantId === currentUser.id || req.applicantIdentifier === currentUser.nisn);
    }
    if (currentRole === 'ALUMNI') {
      // Alumni only sees their own requests
      return req.applicantRole === 'ALUMNI' && 
        (req.applicantId === currentUser.id || req.applicantIdentifier === currentUser.nisn);
    }
    if (currentRole === 'GURU') {
      // Guru sees requests assigned to teacher or created by them
      return req.applicantId === currentUser.id || req.applicantRole === 'GURU';
    }
    // PETUGAS_TU, KEPALA_SEKOLAH, ADMIN see school-level desk
    return true;
  });

  const filteredRequests = visibleRequests.filter(req => {
    const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
    const matchesSearch = 
      req.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.issuedLetterNumber && req.issuedLetterNumber.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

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
      SUBMITTED: 'Terkirim / Antrean',
      UNDER_REVIEW: 'Sedang Diperiksa TU',
      NEEDS_REVISION: 'Perlu Revisi Dokumen',
      VERIFIED: 'Berkas Lengkap & Sah',
      PENDING_APPROVAL: 'Menunggu Pengesahan Kepsek',
      APPROVED: 'Disetujui',
      REJECTED: 'Ditolak',
      ISSUED: 'Surat Terbit (Ada QR)',
      COMPLETED: 'Selesai / Terbit',
      CANCELLED: 'Dibatalkan',
    };
    return map[status] || status;
  };

  const isRegularUser = currentRole === 'SISWA' || currentRole === 'ALUMNI';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Title & Stats */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {isRegularUser ? 'Riwayat & Tiket Permohonan Saya' : 'Service Desk Persuratan Sekolah'}
            </h1>
            <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
              {filteredRequests.length} Tiket
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isRegularUser
              ? `Memantau status surat resmi atas nama ${currentUser.name} (${currentUser.role}).`
              : 'Daftar permohonan surat masuk dan antrean kerja administrasi sekolah.'}
          </p>
        </div>

        {isRegularUser && (
          <button
            onClick={() => setActiveNavTab('pengajuan-baru')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Ajukan Surat Baru</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar - Simplified */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        
        {/* Status filter dropdown */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold text-slate-700"
          >
            <option value="ALL">Semua Status</option>
            <option value="SUBMITTED">Antrean Masuk</option>
            <option value="UNDER_REVIEW">Pemeriksaan Berkas</option>
            <option value="NEEDS_REVISION">Perlu Revisi</option>
            <option value="PENDING_APPROVAL">Menunggu Tanda Tangan</option>
            <option value="COMPLETED">Selesai / Terbit</option>
            <option value="REJECTED">Ditolak</option>
          </select>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nomor tiket / nama surat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
          />
        </div>

      </div>

      {/* Main Tickets Table / Cards */}
      <div className="space-y-3">
        {filteredRequests.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-slate-700">
              {isRegularUser ? 'Belum Ada Permohonan Surat' : 'Tidak Ada Tiket yang Sesuai'}
            </div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {isRegularUser 
                ? 'Anda belum pernah mengajukan surat atau tidak ada tiket yang cocok dengan filter saat ini.'
                : 'Tidak ada data permohonan dalam kriteria filter ini.'}
            </p>
            {isRegularUser && (
              <button
                onClick={() => setActiveNavTab('pengajuan-baru')}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700"
              >
                Buat Pengajuan Sekarang
              </button>
            )}
          </div>
        ) : (
          filteredRequests.map(req => {
            const isCompleted = req.status === 'COMPLETED' || req.status === 'ISSUED';
            const isRevision = req.status === 'NEEDS_REVISION';

            return (
              <div 
                key={req.id} 
                onClick={() => setSelectedRequestId(req.id)}
                className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isRevision ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                {/* Left: Ticket info */}
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {req.ticketNumber}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(req.status)}`}>
                      {getStatusLabel(req.status)}
                    </span>
                    <RealtimePickupEstimator request={req} variant="compact" />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {req.serviceName}
                  </h3>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span>Diajukan: {req.createdAt.substring(0, 10)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Tenggat SLA: {req.slaDueDate.substring(0, 10)}</span>
                    {!isRegularUser && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-700">Pemohon: {req.applicantName}</span>
                      </>
                    )}
                  </div>

                  {/* Warning message if needs revision */}
                  {isRevision && req.revisionNotes && (
                    <div className="p-2 bg-rose-100/80 rounded-lg text-rose-900 text-[11px] font-medium flex items-center gap-1.5 mt-1">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>Perlu Perbaikan: "{req.revisionNotes}"</span>
                    </div>
                  )}

                  {/* E-Surat notice if completed */}
                  {isCompleted && req.issuedLetterNumber && (
                    <div className="text-[11px] text-emerald-800 font-medium flex items-center gap-1 pt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Nomor Surat Resmi: <strong className="font-mono">{req.issuedLetterNumber}</strong></span>
                    </div>
                  )}
                </div>

                {/* Right: Action button */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRequestId(req.id);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs ${
                      isCompleted 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                        : isRevision
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    <span>{isCompleted ? 'Unduh E-Surat' : isRevision ? 'Perbaiki Berkas' : 'Lihat Status'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
