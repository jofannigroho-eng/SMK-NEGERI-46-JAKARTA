import React from 'react';
import { 
  Inbox, 
  Clock, 
  CheckCircle2, 
  BarChart2, 
  TrendingUp
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Cell 
} from 'recharts';

interface LetterSummaryChartCardProps {
  title?: string;
  subtitle?: string;
  suratMasuk: number;
  sedangDiproses: number;
  sudahTerverifikasi: number;
  className?: string;
}

export const LetterSummaryChartCard: React.FC<LetterSummaryChartCardProps> = ({
  title = 'Visualisasi Ringkasan Surat',
  subtitle = 'Statistik perbandingan surat masuk, dalam proses, dan telah terverifikasi resmi',
  suratMasuk,
  sedangDiproses,
  sudahTerverifikasi,
  className = '',
}) => {
  const total = suratMasuk + sedangDiproses + sudahTerverifikasi;

  // Chart dataset
  const chartData = [
    {
      name: 'Surat Masuk',
      jumlah: suratMasuk,
      color: '#3b82f6', // blue-500
      lightBg: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      name: 'Sedang Diproses',
      jumlah: sedangDiproses,
      color: '#f59e0b', // amber-500
      lightBg: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      name: 'Sudah Terverifikasi',
      jumlah: sudahTerverifikasi,
      color: '#10b981', // emerald-500
      lightBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
  ];

  // Percentage calculations
  const pMasuk = total > 0 ? Math.round((suratMasuk / total) * 100) : 0;
  const pProses = total > 0 ? Math.round((sedangDiproses / total) * 100) : 0;
  const pVerif = total > 0 ? Math.round((sudahTerverifikasi / total) * 100) : 0;

  // Custom Tooltip for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = total > 0 ? Math.round((data.jumlah / total) * 100) : 0;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
          <p className="font-bold text-slate-200">{data.name}</p>
          <p className="text-sm font-black text-amber-400">
            {data.jumlah} <span className="text-[11px] font-normal text-slate-300">dokumen ({percentage}%)</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6 ${className}`}>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <BarChart2 className="w-4 h-4" />
            </div>
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
              {title}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-medium text-slate-500">Total Akumulasi:</span>
          <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-900 font-bold text-xs tabular-nums">
            {total} Surat
          </span>
        </div>
      </div>

      {/* 3 Metric Summary Strips (Flat Single-Elevation) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 bg-slate-50/70 rounded-xl border border-slate-200/80">
        
        {/* 1. Surat Masuk */}
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block">
              Surat Masuk
            </span>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {suratMasuk}
            </div>
            <span className="text-[11px] text-slate-500 font-medium tabular-nums">
              {pMasuk}% dari total surat
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" />
          </div>
        </div>

        {/* 2. Surat Sedang Diproses */}
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
              Sedang Diproses
            </span>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {sedangDiproses}
            </div>
            <span className="text-[11px] text-slate-500 font-medium tabular-nums">
              {pProses}% dalam antrean
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* 3. Surat Sudah Terverifikasi */}
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
              Sudah Terverifikasi
            </span>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {sudahTerverifikasi}
            </div>
            <span className="text-[11px] text-slate-500 font-medium tabular-nums">
              {pVerif}% selesai / sah
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Simple Graphic Visualization: Interactive Bar Chart */}
      <div className="pt-2 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span>Grafik Perbandingan Status Surat</span>
          </div>
          <span className="text-[11px] text-slate-400 font-normal">
            Satuan: Dokumen
          </span>
        </div>

        {/* Recharts Responsive Container */}
        <div className="h-48 sm:h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 8, left: -24, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="name" 
                interval={0}
                tick={{ fontSize: 10, fill: '#475569', fontWeight: 600 }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis 
                allowDecimals={false}
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }} />
              <Bar 
                dataKey="jumlah" 
                radius={[8, 8, 0, 0]} 
                maxBarSize={64}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Visual Multi-Segment Proportion Bar */}
        <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
          <div className="flex justify-between text-[11px] font-medium text-slate-500">
            <span>Komposisi Penyelesaian Surat:</span>
            <span className="font-bold text-slate-800">
              {pVerif}% Terverifikasi Resmi
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-200 flex overflow-hidden">
            {pMasuk > 0 && (
              <div 
                className="bg-blue-500 transition-all duration-500" 
                style={{ width: `${pMasuk}%` }}
                title={`Surat Masuk: ${pMasuk}%`}
              />
            )}
            {pProses > 0 && (
              <div 
                className="bg-amber-500 transition-all duration-500" 
                style={{ width: `${pProses}%` }}
                title={`Sedang Diproses: ${pProses}%`}
              />
            )}
            {pVerif > 0 && (
              <div 
                className="bg-emerald-500 transition-all duration-500" 
                style={{ width: `${pVerif}%` }}
                title={`Sudah Terverifikasi: ${pVerif}%`}
              />
            )}
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-600 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Surat Masuk ({pMasuk}%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Sedang Diproses ({pProses}%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Sudah Terverifikasi ({pVerif}%)</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
