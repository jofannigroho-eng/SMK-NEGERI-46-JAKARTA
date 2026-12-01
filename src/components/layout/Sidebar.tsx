import React from 'react';
import {
  LayoutDashboard,
  Layers,
  Inbox,
  FilePlus2,
  CheckSquare,
  FileCheck2,
  Mail,
  FileText,
  Archive,
  BarChart3,
  Database,
  History,
  ShieldCheck,
  ChevronRight,
  ClipboardList,
  Terminal,
  X,
  Menu,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolLogo } from '../common/SchoolLogo';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  onOpenMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen = false,
  onCloseMobile,
  onOpenMobile,
}) => {
  const {
    currentRole,
    activeNavTab,
    setActiveNavTab,
    serviceRequests,
    dispositions,
    setOpenVerificationModal,
    setOpenDockerDocsModal,
  } = useApp();

  const pendingApprovalsCount = serviceRequests.filter(
    r => r.status === 'PENDING_APPROVAL'
  ).length;
  const underReviewCount = serviceRequests.filter(
    r => r.status === 'UNDER_REVIEW' || r.status === 'SUBMITTED'
  ).length;
  const pendingDispositionsCount = dispositions.filter(
    d => d.status === 'MENUNGGU'
  ).length;

  const myRequestsCount = serviceRequests.filter(
    r =>
      (currentRole === 'SISWA' && r.applicantRole === 'SISWA') ||
      (currentRole === 'ALUMNI' && r.applicantRole === 'ALUMNI') ||
      (currentRole === 'GURU' && r.applicantRole === 'GURU')
  ).length;

  interface NavItem {
    id: string;
    label: string;
    shortLabel?: string;
    icon: React.ReactNode;
    badge?: number;
    badgeColor?: string;
  }

  const getNavItemsForRole = (): { title: string; items: NavItem[] }[] => {
    if (currentRole === 'SISWA') {
      return [
        {
          title: 'MENU SISWA',
          items: [
            {
              id: 'dashboard',
              label: 'Beranda Siswa',
              shortLabel: 'Beranda',
              icon: <LayoutDashboard className="w-4 h-4" />,
            },
            {
              id: 'pengajuan-baru',
              label: 'Ajukan Surat Baru',
              shortLabel: 'Ajukan',
              icon: <FilePlus2 className="w-4 h-4" />,
            },
            {
              id: 'service-desk',
              label: 'Riwayat Surat Saya',
              shortLabel: 'Riwayat',
              icon: <ClipboardList className="w-4 h-4" />,
              badge: myRequestsCount > 0 ? myRequestsCount : undefined,
              badgeColor: 'bg-blue-600 text-white',
            },
            {
              id: 'katalog-layanan',
              label: 'Daftar Layanan Surat',
              shortLabel: 'Katalog',
              icon: <Layers className="w-4 h-4" />,
            },
          ],
        },
      ];
    }

    if (currentRole === 'ALUMNI') {
      return [
        {
          title: 'MENU ALUMNI',
          items: [
            {
              id: 'dashboard',
              label: 'Beranda Alumni',
              shortLabel: 'Beranda',
              icon: <LayoutDashboard className="w-4 h-4" />,
            },
            {
              id: 'pengajuan-baru',
              label: 'Ajukan Legalisir / Surat',
              shortLabel: 'Ajukan',
              icon: <FilePlus2 className="w-4 h-4" />,
            },
            {
              id: 'service-desk',
              label: 'Riwayat Permohonan Saya',
              shortLabel: 'Riwayat',
              icon: <ClipboardList className="w-4 h-4" />,
              badge: myRequestsCount > 0 ? myRequestsCount : undefined,
              badgeColor: 'bg-teal-600 text-white',
            },
            {
              id: 'katalog-layanan',
              label: 'Katalog Layanan Alumni',
              shortLabel: 'Katalog',
              icon: <Layers className="w-4 h-4" />,
            },
          ],
        },
      ];
    }

    if (currentRole === 'GURU') {
      return [
        {
          title: 'MENU GURU',
          items: [
            {
              id: 'dashboard',
              label: 'Beranda Guru',
              shortLabel: 'Beranda',
              icon: <LayoutDashboard className="w-4 h-4" />,
            },
            {
              id: 'inbox-persetujuan',
              label: 'Verifikasi Siswa',
              shortLabel: 'Verifikasi',
              icon: <FileCheck2 className="w-4 h-4" />,
              badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
              badgeColor: 'bg-amber-600 text-white',
            },
            {
              id: 'pengajuan-baru',
              label: 'Ajukan Surat Tugas (SPT)',
              shortLabel: 'SPT Baru',
              icon: <FilePlus2 className="w-4 h-4" />,
            },
            {
              id: 'service-desk',
              label: 'Riwayat Pengajuan',
              shortLabel: 'Riwayat',
              icon: <ClipboardList className="w-4 h-4" />,
            },
            {
              id: 'persuratan',
              label: 'Disposisi & Surat',
              shortLabel: 'Surat',
              icon: <Mail className="w-4 h-4" />,
            },
          ],
        },
      ];
    }

    if (currentRole === 'KEPALA_SEKOLAH') {
      return [
        {
          title: 'EKSEKUTIF KEPALA SEKOLAH',
          items: [
            {
              id: 'dashboard',
              label: 'Dashboard Eksekutif',
              shortLabel: 'Beranda',
              icon: <LayoutDashboard className="w-4 h-4" />,
            },
            {
              id: 'inbox-persetujuan',
              label: 'Inbox Tanda Tangan',
              shortLabel: 'TTD Surat',
              icon: <FileCheck2 className="w-4 h-4" />,
              badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
              badgeColor: 'bg-amber-600 text-white',
            },
            {
              id: 'persuratan',
              label: 'Surat Masuk & Disposisi',
              shortLabel: 'Disposisi',
              icon: <Mail className="w-4 h-4" />,
              badge: pendingDispositionsCount > 0 ? pendingDispositionsCount : undefined,
              badgeColor: 'bg-purple-600 text-white',
            },
            {
              id: 'service-desk',
              label: 'Pemantauan Semua Tiket',
              shortLabel: 'Tiket',
              icon: <Inbox className="w-4 h-4" />,
            },
            {
              id: 'laporan',
              label: 'Laporan & Kinerja SLA',
              shortLabel: 'Laporan',
              icon: <BarChart3 className="w-4 h-4" />,
            },
            {
              id: 'arsip-digital',
              label: 'Arsip Dokumen Terbit',
              shortLabel: 'Arsip',
              icon: <Archive className="w-4 h-4" />,
            },
          ],
        },
      ];
    }

    if (currentRole === 'PETUGAS_TU') {
      return [
        {
          title: 'PELAYANAN TATA USAHA',
          items: [
            {
              id: 'dashboard',
              label: 'Dashboard Pelayanan',
              shortLabel: 'Beranda',
              icon: <LayoutDashboard className="w-4 h-4" />,
            },
            {
              id: 'antrean-verifikasi',
              label: 'Antrean Verifikasi TU',
              shortLabel: 'Antrean',
              icon: <CheckSquare className="w-4 h-4" />,
              badge: underReviewCount > 0 ? underReviewCount : undefined,
              badgeColor: 'bg-blue-600 text-white',
            },
            {
              id: 'service-desk',
              label: 'Service Desk & Semua Tiket',
              shortLabel: 'Tiket',
              icon: <Inbox className="w-4 h-4" />,
            },
            {
              id: 'persuratan',
              label: 'Surat Masuk & Keluar',
              shortLabel: 'Persuratan',
              icon: <Mail className="w-4 h-4" />,
            },
            {
              id: 'template-surat',
              label: 'Template & Format Nomor',
              shortLabel: 'Template',
              icon: <FileText className="w-4 h-4" />,
            },
            {
              id: 'arsip-digital',
              label: 'Arsip Dokumen Resmi',
              shortLabel: 'Arsip',
              icon: <Archive className="w-4 h-4" />,
            },
          ],
        },
      ];
    }

    return [
      {
        title: 'UTAMA',
        items: [
          {
            id: 'dashboard',
            label: 'Dashboard Admin',
            shortLabel: 'Beranda',
            icon: <LayoutDashboard className="w-4 h-4" />,
          },
          {
            id: 'service-desk',
            label: 'Semua Tiket & Service Desk',
            shortLabel: 'Tiket',
            icon: <Inbox className="w-4 h-4" />,
          },
          {
            id: 'antrean-verifikasi',
            label: 'Antrean Verifikasi TU',
            shortLabel: 'Antrean',
            icon: <CheckSquare className="w-4 h-4" />,
          },
          {
            id: 'inbox-persetujuan',
            label: 'Inbox Persetujuan',
            shortLabel: 'TTD',
            icon: <FileCheck2 className="w-4 h-4" />,
          },
        ],
      },
      {
        title: 'PERSURATAN & ARSIP',
        items: [
          {
            id: 'persuratan',
            label: 'Surat Masuk & Disposisi',
            shortLabel: 'Surat',
            icon: <Mail className="w-4 h-4" />,
          },
          {
            id: 'template-surat',
            label: 'Template Surat',
            shortLabel: 'Template',
            icon: <FileText className="w-4 h-4" />,
          },
          {
            id: 'arsip-digital',
            label: 'Arsip Digital',
            shortLabel: 'Arsip',
            icon: <Archive className="w-4 h-4" />,
          },
        ],
      },
      {
        title: 'MANAJEMEN',
        items: [
          {
            id: 'laporan',
            label: 'Laporan & Analitik',
            shortLabel: 'Laporan',
            icon: <BarChart3 className="w-4 h-4" />,
          },
          {
            id: 'master-data',
            label: 'Master Data',
            shortLabel: 'Master',
            icon: <Database className="w-4 h-4" />,
          },
          {
            id: 'audit-log',
            label: 'Audit Trail',
            shortLabel: 'Log',
            icon: <History className="w-4 h-4" />,
          },
        ],
      },
    ];
  };

  const sections = getNavItemsForRole();
  const flatItems = sections.flatMap(s => s.items);
  const bottomQuickItems = flatItems.slice(0, 3);

  const handleNavSelect = (tabId: string) => {
    setActiveNavTab(tabId);
    if (onCloseMobile) onCloseMobile();
  };

  const renderNavSections = () => (
    <div className="py-4 px-3 overflow-y-auto space-y-5 flex-1">
      {sections.map(section => (
        <div key={section.title} className="space-y-1.5">
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {section.title}
          </div>
          <div className="space-y-1">
            {section.items.map(item => {
              const isActive = activeNavTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={isActive ? 'text-white shrink-0' : 'text-slate-400 shrink-0'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded-md tabular-nums ${
                          item.badgeColor || 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      {/* 1. DESKTOP PERSISTENT SIDEBAR */}
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col justify-between shrink-0 select-none">
        {renderNavSections()}

        <div className="px-4 py-3.5 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-1.5 text-blue-400 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[11px]">Sistem Persuratan Resmi</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Peran Aktif: <strong className="text-slate-200">{currentRole.replace('_', ' ')}</strong>
          </div>
        </div>
      </aside>

      {/* 2. MOBILE SLIDE-OVER NAVIGATION DRAWER */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi Sekolah"
        >
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-full shadow-2xl z-10">
            {/* Drawer Header */}
            <div className="px-4 h-14 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <SchoolLogo size={30} />
                <span className="font-display font-bold text-sm text-white">SchoolServe</span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Tutup menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNavSections()}

            {/* Quick Mobile Tools + Role Summary */}
            <div className="p-3 border-t border-slate-800 space-y-2 shrink-0">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpenVerificationModal(true);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className="px-2.5 py-2 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verifikasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenDockerDocsModal(true);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className="px-2.5 py-2 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5 text-blue-400" />
                  <span>Docker & API</span>
                </button>
              </div>
              <div className="px-1 pt-1 text-[11px] text-slate-400">
                Peran Aktif:{' '}
                <strong className="text-slate-200">{currentRole.replace('_', ' ')}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MOBILE THUMB-FRIENDLY BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navigasi Cepat"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 h-14 px-1"
      >
        {bottomQuickItems.map(item => {
          const isActive = activeNavTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNavTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                isActive ? 'text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[14px] h-[14px] rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="truncate max-w-[74px]">{item.shortLabel || item.label}</span>
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-blue-600 rounded-b-full" />
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenMobile}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>Lainnya</span>
        </button>
      </nav>
    </>
  );
};
