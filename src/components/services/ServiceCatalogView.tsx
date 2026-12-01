import React, { useState } from 'react';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  ArrowRight, 
  Search, 
  ShieldCheck, 
  Sparkles,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ServiceCatalogItem } from '../../types';

export const ServiceCatalogView: React.FC<{ onSelectService?: (serviceId: string) => void }> = ({ onSelectService }) => {
  const { serviceCatalog, currentRole, setActiveNavTab, schoolSettings } = useApp();
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 1. FILTER STRICTLY ACCORDING TO USER'S ROLE
  // Siswa can only see SISWA services; Alumni only ALUMNI; Guru only GURU; Admin/TU can see all.
  const roleFilteredServices = serviceCatalog.filter(service => {
    if (currentRole === 'SISWA') {
      return service.targetAudience.includes('SISWA') || service.category === 'SISWA_AKTIF';
    }
    if (currentRole === 'ALUMNI') {
      return service.targetAudience.includes('ALUMNI') || service.category === 'ALUMNI';
    }
    if (currentRole === 'GURU') {
      return service.targetAudience.includes('GURU') || service.category === 'GURU_STAF';
    }
    // ADMIN or PETUGAS_TU or KEPALA_SEKOLAH can see all
    return true;
  });

  const displayServices = roleFilteredServices.filter(service =>
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleApply = (serviceId: string) => {
    if (onSelectService) {
      onSelectService(serviceId);
    }
    setActiveNavTab('pengajuan-baru');
  };

  const getRoleTitle = () => {
    switch (currentRole) {
      case 'SISWA': return 'Layanan Administrasi Siswa Aktif';
      case 'ALUMNI': return 'Layanan Administrasi Alumni Sekolah';
      case 'GURU': return 'Layanan Persuratan Guru & Kepegawaian';
      default: return 'Katalog Layanan Administrasi & E-Surat';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header Banner - Clean and Simple */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>{getRoleTitle()}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Pilih Surat yang Ingin Anda Ajukan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {currentRole === 'SISWA' && `Layanan ini khusus diperuntukkan bagi siswa aktif ${schoolSettings.name}.`}
              {currentRole === 'ALUMNI' && `Layanan ini khusus diperuntukkan bagi alumni kelulusan ${schoolSettings.name}.`}
              {currentRole === 'GURU' && 'Layanan ini khusus diperuntukkan bagi tenaga pendidik dan kepegawaian.'}
              {(currentRole === 'ADMIN' || currentRole === 'PETUGAS_TU' || currentRole === 'KEPALA_SEKOLAH') && 
                'Daftar seluruh katalog permohonan surat resmi sekolah ber-SLA terukur.'}
            </p>
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-60 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari surat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Helpful Info Alert */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 bg-blue-50/50 p-3 rounded-xl border border-blue-100/60">
          <Info className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            Setiap pengajuan diproses secara digital, tanpa kertas (paperless), dan menghasilkan e-surat resmi ber-QR Code dengan verifikasi keaslian.
          </span>
        </div>
      </div>

      {/* Services Cards List - Simple & Clear */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayServices.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400 text-xs">
            Tidak ada layanan yang sesuai dengan pencarian atau peran akun Anda.
          </div>
        ) : (
          displayServices.map(service => (
            <div
              key={service.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                
                {/* Meta info header */}
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {service.code}
                  </span>
                  <div className="flex items-center gap-1 font-semibold text-[11px] text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>SLA {service.slaDays} Hari Kerja</span>
                  </div>
                </div>

                {/* Service Name & Description */}
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {service.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {/* Requirements */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-700">Persyaratan Dokumen yang Diperlukan:</div>
                  <ul className="space-y-1 text-[11px] text-slate-600">
                    {service.requirements.map(req => (
                      <li key={req.id} className="flex items-start gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                        <span className="leading-tight">{req.name} {req.mandatory && <span className="text-red-500 font-bold">*</span>}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Action Button Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                  Biaya: GRATIS
                </span>
                <button
                  onClick={() => handleApply(service.id)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>Ajukan Surat Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
};
