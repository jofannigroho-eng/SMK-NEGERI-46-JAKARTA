import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  FileText,
  CheckCircle2,
  Clock,
  Lock,
  ArrowRight,
  School,
  GraduationCap,
  Building2,
  Terminal,
  FileCheck2,
  Eye,
  X,
  Maximize2,
  ArrowUpRight,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolLogo } from '../common/SchoolLogo';
import { LoginForm } from '../auth/LoginForm';
import { RealtimePickupEstimator } from '../common/RealtimePickupEstimator';

interface ServicePreviewItem {
  id: string;
  audience: string;
  title: string;
  description: string;
  estimate: string;
  ctaLabel: string;
  icon: React.ReactNode;
  accentClass: string;
}

const SERVICE_ITEMS: ServicePreviewItem[] = [
  {
    id: 'siswa-aktif',
    audience: 'Siswa Aktif',
    title: 'Surat Keterangan Siswa Aktif',
    description:
      'Untuk perpanjangan tunjangan kantor orang tua, BPJS, perbankan, dan kelengkapan administrasi beasiswa eksternal.',
    estimate: '1 Hari Kerja',
    ctaLabel: 'Ajukan Surat',
    icon: <FileText className="w-5 h-5" />,
    accentClass: 'bg-blue-50 text-blue-700',
  },
  {
    id: 'dispensasi',
    audience: 'Perwakilan Sekolah',
    title: 'Dispensasi Kegiatan & Lomba',
    description:
      'Izin resmi dispensasi KBM untuk mengikuti olimpiade, kejuaraan olahraga, kompetisi seni, dan kegiatan kedinasan.',
    estimate: '1 Hari Kerja',
    ctaLabel: 'Ajukan Dispensasi',
    icon: <CheckCircle2 className="w-5 h-5" />,
    accentClass: 'bg-amber-50 text-amber-700',
  },
  {
    id: 'rekomendasi',
    audience: 'Prestasi Siswa',
    title: 'Rekomendasi Beasiswa & SNBP',
    description:
      'Surat rekomendasi Kepala Sekolah untuk pendaftaran beasiswa, seleksi nasional perguruan tinggi, dan program unggulan.',
    estimate: '2 Hari Kerja',
    ctaLabel: 'Ajukan Rekomendasi',
    icon: <GraduationCap className="w-5 h-5" />,
    accentClass: 'bg-indigo-50 text-indigo-700',
  },
  {
    id: 'legalisir',
    audience: 'Alumni',
    title: 'Legalisir Ijazah & SKHUN',
    description:
      'Pengesahan dokumen kelulusan digital dan cap basah untuk kebutuhan melamar kerja, CPNS, maupun studi lanjut.',
    estimate: '1 – 2 Hari Kerja',
    ctaLabel: 'Ajukan Legalisir',
    icon: <FileCheck2 className="w-5 h-5" />,
    accentClass: 'bg-emerald-50 text-emerald-700',
  },
  {
    id: 'pengganti-ijazah',
    audience: 'Arsip Alumni',
    title: 'Pengganti Ijazah Hilang / Rusak',
    description:
      'Penerbitan surat keterangan resmi pengganti ijazah berdasarkan penelusuran arsip buku induk dan DKHUN sekolah.',
    estimate: '3 Hari Kerja',
    ctaLabel: 'Ajukan Layanan Arsip',
    icon: <Building2 className="w-5 h-5" />,
    accentClass: 'bg-rose-50 text-rose-700',
  },
];

export const LandingPage: React.FC = () => {
  const {
    schoolSettings,
    serviceRequests,
    setOpenVerificationModal,
    setOpenDockerDocsModal,
    setSelectedRequestId,
  } = useApp();

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalMode, setLoginModalMode] = useState<'login' | 'register'>('login');
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false);

  const [ticketInput, setTicketInput] = useState('');
  const [trackedTicket, setTrackedTicket] = useState<typeof serviceRequests[0] | null | undefined>(
    undefined
  );

  const openAuthModal = (mode: 'login' | 'register') => {
    setLoginModalMode(mode);
    setIsLoginModalOpen(true);
  };

  const handleTrackTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    const found = serviceRequests.find(
      r => r.ticketNumber.toUpperCase() === ticketInput.trim().toUpperCase()
    );
    setTrackedTicket(found || null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 selection:bg-blue-600 selection:text-white">
      {/* 1. CLEAN 3-ZONE TOP NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Logo + Single Clean Wordmark */}
          <a href="#" className="flex items-center gap-2.5 shrink-0 group">
            <SchoolLogo size={36} />
            <span className="font-display font-bold text-lg tracking-tight text-slate-900 whitespace-nowrap">
              SchoolServe
            </span>
          </a>

          {/* Zone 2: Concise Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-semibold text-slate-600">
            <a
              href="#layanan-persuratan"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Layanan Surat
            </a>
            <a
              href="#lacak-tiket"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Lacak Tiket
            </a>
            <button
              type="button"
              onClick={() => setOpenVerificationModal(true)}
              className="hover:text-emerald-700 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verifikasi E-Surat</span>
            </button>
            <button
              type="button"
              onClick={() => setOpenDockerDocsModal(true)}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <Terminal className="w-4 h-4 text-slate-500" />
              <span>Dokumentasi API</span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Action (+ compact mobile tools) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setOpenVerificationModal(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Verifikasi Keaslian E-Surat"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Verifikasi</span>
            </button>

            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-semibold text-xs sm:text-[13px] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Masuk Layanan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. BRIGHT ARCHITECTURAL FULL-VIEWPORT HERO */}
      <section className="relative min-h-[calc(100svh-4rem)] flex flex-col justify-between overflow-hidden bg-slate-900 text-white">
        {/* Bright School Courtyard Photography */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/aistudio/Halaman_Sekolah_SMKN_46_Jakarta_b101ce69.png"
            alt="Halaman Utama SMK Negeri 46 Jakarta"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[58%_35%] sm:object-center brightness-105 contrast-[1.03]"
          />
          {/* Mobile scrim: keeps upper school building bright & crisp, darkens lower text area for high contrast */}
          <div className="md:hidden absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/10" />
          {/* Desktop directional scrim: keeps right/center building bright, readable on left */}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-slate-950/10" />
          <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/20" />
        </div>

        {/* Main Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-36 sm:pt-28 lg:pt-16 pb-6 sm:pb-10 flex-1 flex flex-col justify-end lg:justify-center gap-6">
          <div className="max-w-2xl space-y-4 sm:space-y-5">
            {/* Unboxed Architectural Eyebrow */}
            <div className="flex items-center gap-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-emerald-300">
              <span className="h-3.5 w-0.5 bg-emerald-400 shrink-0" />
              <span className="leading-snug">{schoolSettings.name} · Pelayanan Terpadu Satu Pintu</span>
            </div>

            {/* Dominant Display Headline */}
            <h1 className="font-display text-[1.85rem] sm:text-5xl lg:text-[3.5rem] font-bold text-white tracking-tight leading-[1.12] sm:leading-[1.08]">
              Pelayanan Administrasi & E-Surat Digital Sekolah
            </h1>

            {/* Concrete Value Proposition */}
            <p className="text-[13px] sm:text-base text-slate-200 max-w-xl leading-relaxed">
              Ajukan surat keterangan siswa aktif, legalisir ijazah alumni, izin dispensasi lomba,
              hingga rekomendasi beasiswa secara mandiri dengan pelacakan tiket dan QR Code resmi.
            </p>

            {/* Primary CTA + Secondary Actions */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="col-span-2 sm:col-span-1 px-6 py-3 sm:py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-slate-950/30 min-h-[44px]"
              >
                <span>Masuk ke Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <UserPlus className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Daftar Akun</span>
              </button>

              <a
                href="#lacak-tiket"
                className="px-4 py-3 sm:py-3.5 rounded-xl bg-white/10 sm:bg-transparent hover:bg-white/15 border border-white/20 sm:border-transparent text-slate-100 hover:text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <Search className="w-4 h-4 text-slate-300 shrink-0" />
                <span>Lacak Tiket</span>
              </a>
            </div>
          </div>

          {/* Unobtrusive Lightbox Trigger */}
          <div className="lg:self-end">
            <button
              type="button"
              onClick={() => setIsImagePreviewOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl bg-slate-950/60 hover:bg-slate-950/85 backdrop-blur-md border border-white/25 text-xs font-medium text-slate-100 transition-colors cursor-pointer min-h-[40px]"
              title="Lihat Foto Sekolah"
            >
              <Maximize2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Lihat Foto Sekolah</span>
            </button>
          </div>
        </div>

        {/* Bottom Architectural KPI Strip (Unified Bar, Clean Mobile 2x2 & Desktop 4-col) */}
        <div className="relative z-10 border-t border-white/20 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3 py-3.5 lg:py-0 lg:gap-0 lg:divide-x divide-white/15">
              <div className="lg:py-4 lg:pr-5">
                <div className="text-[11px] font-medium text-slate-300">Estimasi SLA</div>
                <div className="text-sm sm:text-lg lg:text-xl font-display font-bold text-white mt-0.5 tabular-nums">
                  1 – 2 Hari Kerja
                </div>
              </div>

              <div className="lg:py-4 lg:px-5">
                <div className="text-[11px] font-medium text-slate-300">Validasi Keaslian</div>
                <div className="text-sm sm:text-lg lg:text-xl font-display font-bold text-white mt-0.5">
                  QR Code & Token
                </div>
              </div>

              <div className="lg:py-4 lg:px-5">
                <div className="text-[11px] font-medium text-slate-300">Biaya Pelayanan</div>
                <div className="text-sm sm:text-lg lg:text-xl font-display font-bold text-emerald-300 mt-0.5">
                  Gratis (Tanpa Pungli)
                </div>
              </div>

              <div className="lg:py-4 lg:pl-5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-slate-300">Identitas Resmi</div>
                  <div className="text-sm sm:text-lg lg:text-xl font-display font-bold text-white mt-0.5 font-mono tabular-nums">
                    NPSN {schoolSettings.npsn}
                  </div>
                </div>
                <a
                  href="#layanan-persuratan"
                  className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
                  title="Lihat Katalog Layanan"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ALUR LAYANAN & KATALOG PERSURATAN DIGITAL */}
      <section id="layanan-persuratan" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-14">
        {/* 3-Step Workflow Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/80">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Alur Pelayanan Mandiri
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Proses Pengajuan Transparan dalam 3 Tahap
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md">
              Setiap permohonan tercatat dengan nomor tiket unik sehingga siswa, alumni, maupun wali kelas dapat memantau progresnya.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 pt-6">
            <div className="pb-5 md:pb-0 md:pr-6 space-y-1.5">
              <div className="font-mono text-xs font-bold text-blue-700 tabular-nums">01</div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Ajukan via Portal Online
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pilih jenis surat, lengkapi data keperluan, dan unggah dokumen pendukung dari perangkat Anda.
              </p>
            </div>

            <div className="py-5 md:py-0 md:px-6 space-y-1.5">
              <div className="font-mono text-xs font-bold text-blue-700 tabular-nums">02</div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Verifikasi & Penomoran TU
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Petugas Tata Usaha memeriksa keabsahan berkas dan menerbitkan nomor surat dinas resmi.
              </p>
            </div>

            <div className="pt-5 md:pt-0 md:pl-6 space-y-1.5">
              <div className="font-mono text-xs font-bold text-emerald-700 tabular-nums">03</div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Pengesahan QR & Ambil Berkas
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Unduh e-surat ber-QR validasi atau ambil cetakan resmi berstempel basah di loket TU lantai 1.
              </p>
            </div>
          </div>
        </div>

        {/* Service Catalog Grid */}
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Katalog Pelayanan
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Layanan Persuratan & E-Dokumen Resmi
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md">
              Diverifikasi langsung oleh Petugas Tata Usaha dan ditandatangani secara digital oleh Kepala Sekolah.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICE_ITEMS.map(item => (
              <article
                key={item.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-400 transition-colors flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.accentClass}`}>
                      {item.icon}
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {item.audience} · <span className="font-mono tabular-nums text-slate-700">{item.estimate}</span>
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Estimasi {item.estimate}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
                  >
                    <span>{item.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}

            {/* 6th Highlighted Action Tile: Portal Masuk */}
            <article className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-blue-300 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-400">
                    Siswa · Alumni · Guru · TU
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    Akses Gerbang Pelayanan
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                    Masuk dengan akun sekolah untuk membuat permohonan surat baru, memantau antrean verifikasi, dan mengunduh e-surat ber-QR.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Masuk</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Daftar
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. PUBLIC TICKET TRACKER & REALTIME PICKUP ESTIMATOR */}
      <section id="lacak-tiket" className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Guidance & Demo Shortcuts */}
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Pelacakan Publik
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Lacak Status Permohonan Tanpa Login
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Masukkan nomor tiket resmi yang Anda terima saat pengajuan untuk memeriksa progres verifikasi Tata Usaha dan jadwal pengambilan berkas.
            </p>

            <div className="pt-2 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Uji Coba Nomor Tiket
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTicketInput('TKT-202610-0011');
                    setTrackedTicket(
                      serviceRequests.find(r => r.ticketNumber === 'TKT-202610-0011')
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-800 hover:text-blue-700 border border-slate-200 hover:border-blue-300 font-mono text-xs font-semibold transition-colors cursor-pointer"
                >
                  TKT-202610-0011 · Surat Terbit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTicketInput('TKT-202610-0024');
                    setTrackedTicket(
                      serviceRequests.find(r => r.ticketNumber === 'TKT-202610-0024')
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-800 hover:text-blue-700 border border-slate-200 hover:border-blue-300 font-mono text-xs font-semibold transition-colors cursor-pointer"
                >
                  TKT-202610-0024 · Menunggu TTD
                </button>
              </div>
            </div>
          </div>

          {/* Right Form & Tracking Result */}
          <div className="lg:col-span-7 space-y-5">
            <form onSubmit={handleTrackTicket} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Contoh: TKT-202610-0011"
                  value={ticketInput}
                  onChange={e => setTicketInput(e.target.value.toUpperCase())}
                  className="w-full pl-10 pr-4 py-3 text-sm font-mono font-semibold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white uppercase text-slate-900"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm transition-colors shrink-0 cursor-pointer"
              >
                Lacak Tiket
              </button>
            </form>

            {trackedTicket !== undefined && (
              <div>
                {trackedTicket ? (
                  <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                      <div>
                        <span className="font-mono text-xs font-bold text-blue-700">
                          {trackedTicket.ticketNumber}
                        </span>
                        <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
                          {trackedTicket.serviceName}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Pemohon:{' '}
                          <strong className="text-slate-900">{trackedTicket.applicantName}</strong> (
                          {trackedTicket.applicantClassOrYear})
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-100 text-blue-800">
                        {trackedTicket.status}
                      </span>
                    </div>

                    <RealtimePickupEstimator request={trackedTicket} variant="detailed" />

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        Masuk ke portal untuk melihat pratinjau dokumen & QR validasi resmi.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRequestId(trackedTicket.id);
                          openAuthModal('login');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Buka Detail & E-Surat</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl text-center font-medium">
                    Nomor tiket tidak ditemukan dalam sistem. Harap periksa kembali penulisan kode tiket Anda.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. QUIET INSTITUTIONAL FOOTER */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-white font-display font-bold text-sm">
              <School className="w-4 h-4 text-blue-400" />
              <span>{schoolSettings.name}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              {schoolSettings.address}, {schoolSettings.provinceCity}. NPSN:{' '}
              <span className="font-mono text-slate-300 tabular-nums">{schoolSettings.npsn}</span>.
            </p>
            <p className="text-xs text-slate-400">
              Telp: {schoolSettings.phone} · Email: {schoolSettings.email}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <span className="text-white font-semibold block">Jam Pelayanan Tata Usaha</span>
            <p className="text-slate-300">{schoolSettings.operatingHours}</p>
            <p className="text-slate-400 leading-relaxed">
              Pengajuan permohonan dan pelacakan nomor tiket secara daring tersedia 24 jam setiap hari.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <span className="text-white font-semibold block">Keabsahan & Pelindungan Data</span>
            <p className="leading-relaxed text-slate-400">
              Dokumen e-surat dilengkapi verifikasi QR Code mengacu pada UU ITE serta pelindungan data sesuai UU No. 27 Tahun 2022 (UU PDP).
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 mt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <div>© 2026 SchoolServe · {schoolSettings.name}. Hak Cipta Dilindungi.</div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setOpenVerificationModal(true)}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Verifikasi E-Surat
            </button>
            <button
              type="button"
              onClick={() => setOpenDockerDocsModal(true)}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Dokumentasi API
            </button>
          </div>
        </div>
      </footer>

      {/* 6. MODAL GERBANG MASUK PELAYANAN RESMI */}
      {isLoginModalOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm p-4 flex min-h-full items-center justify-center"
          onClick={e => {
            if (e.target === e.currentTarget) setIsLoginModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-[430px] my-auto bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>

            <LoginForm
              key={loginModalMode}
              defaultMode={loginModalMode}
              onSuccess={() => setIsLoginModalOpen(false)}
              inModal={true}
            />
          </div>
        </div>
      )}

      {/* 7. MODAL PRATINJAU FOTO SEKOLAH RESMI (LIGHTBOX FULL HD) */}
      {isImagePreviewOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-md p-4 sm:p-6 flex min-h-full items-center justify-center"
          onClick={e => {
            if (e.target === e.currentTarget) setIsImagePreviewOpen(false);
          }}
        >
          <div className="relative w-full max-w-5xl my-auto bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/15">
            <button
              type="button"
              onClick={() => setIsImagePreviewOpen(false)}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-colors cursor-pointer border border-white/20"
              title="Tutup Pratinjau"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-black flex items-center justify-center">
              <img
                src="/assets/aistudio/Halaman_Sekolah_SMKN_46_Jakarta_b101ce69.png"
                alt="Halaman Utama SMK Negeri 46 Jakarta"
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[78vh] object-contain mx-auto"
              />
            </div>

            <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  Lingkungan Sekolah Hijau
                </div>
                <h4 className="font-display text-sm sm:text-base font-bold text-white mt-0.5">
                  {schoolSettings.name} · Halaman Utama & Gedung Pembelajaran 3 Lantai
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Fasilitas lapangan olahraga terpadu, ruang tata usaha lantai 1, dan laboratorium kejuruan.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsImagePreviewOpen(false);
                    openAuthModal('login');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Masuk ke Layanan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
