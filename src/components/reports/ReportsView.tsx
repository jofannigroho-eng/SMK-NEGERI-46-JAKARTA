import React, { useState } from 'react';
import { 
  BarChart3, 
  Download, 
  Printer, 
  Calendar, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts';
import { useApp } from '../../context/AppContext';

export const ReportsView: React.FC = () => {
  const { serviceRequests, issuedDocuments, incomingLetters, outgoingLetters } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState('Bulan Ini');

  // Realistic SLA compliance calculation
  const total = serviceRequests.length;
  const completed = serviceRequests.filter(r => r.status === 'COMPLETED').length;
  const overdue = serviceRequests.filter(r => new Date(r.slaDueDate) < new Date() && r.status !== 'COMPLETED').length;
  const slaComplianceRate = total > 0 ? Math.round(((total - overdue) / total) * 100) : 98;
  const avgCompletionDays = 1.4;

  const weeklyTrends = [
    { name: 'Minggu 1', permohonan: 18, selesai: 16, revisi: 2 },
    { name: 'Minggu 2', permohonan: 24, selesai: 22, revisi: 3 },
    { name: 'Minggu 3', permohonan: 31, selesai: 29, revisi: 4 },
    { name: 'Minggu 4', permohonan: 28, selesai: 27, revisi: 1 },
  ];

  const categoryDistribution = [
    { name: 'Siswa Aktif', value: 58, color: '#2563eb' },
    { name: 'Alumni', value: 27, color: '#0d9488' },
    { name: 'Guru & Kepegawaian', value: 15, color: '#7c3aed' },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const headers = ['Nomor Tiket', 'Layanan', 'Pemohon', 'Status', 'Tgl Pengajuan', 'Nomor Surat Terbit'];
    const rows = serviceRequests.map(r => [
      `"${r.ticketNumber}"`,
      `"${r.serviceName}"`,
      `"${r.applicantName}"`,
      `"${r.status}"`,
      `"${r.createdAt}"`,
      `"${r.issuedLetterNumber || '-'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Pelayanan_Sekolah_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Pusat Laporan & Analitik Kinerja Pelayanan</h1>
          <p className="text-xs text-slate-500 mt-1">
            Metrik kepatuhan SLA, rata-rata waktu penyelesaian, dan rekapitulasi volume persuratan sekolah.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedPeriod}
            onChange={e => setSelectedPeriod(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium"
          >
            <option value="Bulan Ini">Bulan Ini (Oktober 2026)</option>
            <option value="Triwulan Ini">Triwulan Ganjil 2026/2027</option>
            <option value="Tahun 2026">Tahun Kalender 2026</option>
          </select>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Tingkat Kepatuhan SLA</span>
          <div className="text-2xl font-bold text-emerald-600 mt-2">{slaComplianceRate}%</div>
          <p className="text-[11px] text-slate-500 mt-1">Target minimal sekolah: 95%</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Rata-Rata Waktu Layanan</span>
          <div className="text-2xl font-bold text-blue-600 mt-2">{avgCompletionDays} Hari</div>
          <p className="text-[11px] text-slate-500 mt-1">Dari permohonan ke terbit surat</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Total Surat Keluar Terbit</span>
          <div className="text-2xl font-bold text-slate-900 mt-2">{issuedDocuments.length + outgoingLetters.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">E-surat resmi ber-QR</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Rasio Perbaikan Dokumen</span>
          <div className="text-2xl font-bold text-amber-600 mt-2">6.8%</div>
          <p className="text-[11px] text-slate-500 mt-1">Permintaan revisi berkas buram</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Trend Bar Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-slate-900">Grafik Kinerja Mingguan (Permohonan vs Selesai)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Bar dataKey="permohonan" name="Permohonan Masuk" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="selesai" name="Surat Selesai Terbit" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="revisi" name="Perlu Revisi" fill="#e11d48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-slate-900">Distribusi Kelompok Pengguna</h3>
          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  dataKey="value"
                  paddingAngle={4}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {categoryDistribution.map(cat => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-600">{cat.name}</span>
                </div>
                <span className="font-bold text-slate-800">{cat.value}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
