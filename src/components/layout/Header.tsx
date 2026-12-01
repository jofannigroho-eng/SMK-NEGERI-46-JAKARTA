import React, { useState } from 'react';
import {
  Bell,
  ShieldCheck,
  Terminal,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  ChevronDown,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolLogo } from '../common/SchoolLogo';
import { PushNotificationCard } from '../common/PushNotificationCard';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    currentRole,
    currentUser,
    logout,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setOpenVerificationModal,
    setOpenDockerDocsModal,
    setSelectedRequestId,
    serviceRequests,
    schoolSettings,
  } = useApp();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof serviceRequests>([]);
  const [isSearching, setIsSearching] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    const queryLower = q.toLowerCase();
    const filtered = serviceRequests.filter(r => {
      if (currentRole === 'SISWA') {
        if (
          r.applicantRole !== 'SISWA' ||
          (r.applicantId !== currentUser.id && r.applicantIdentifier !== currentUser.nisn)
        ) {
          return false;
        }
      } else if (currentRole === 'ALUMNI') {
        if (
          r.applicantRole !== 'ALUMNI' ||
          (r.applicantId !== currentUser.id && r.applicantIdentifier !== currentUser.nisn)
        ) {
          return false;
        }
      } else if (currentRole === 'GURU') {
        if (r.applicantRole !== 'GURU' && r.applicantId !== currentUser.id) {
          return false;
        }
      }
      return (
        r.ticketNumber.toLowerCase().includes(queryLower) ||
        r.applicantName.toLowerCase().includes(queryLower) ||
        r.serviceName.toLowerCase().includes(queryLower) ||
        (r.issuedLetterNumber && r.issuedLetterNumber.toLowerCase().includes(queryLower))
      );
    });
    setSearchResults(filtered);
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 text-white shadow-sm">
      <div className="px-3 sm:px-4 lg:px-6 h-14 lg:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Drawer Trigger + Brand logo & title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer shrink-0"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2.5 min-w-0">
            <SchoolLogo size={34} />
            <div className="min-w-0">
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-white block leading-tight whitespace-nowrap">
                SchoolServe
              </span>
              <p className="text-[11px] text-slate-400 hidden sm:block leading-tight truncate max-w-[180px] lg:max-w-none">
                {schoolSettings.name}
              </p>
            </div>
          </div>
        </div>

        {/* Desktop Global Search Bar */}
        <div className="relative flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nomor tiket, nama pemohon, atau no surat..."
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => {
                if (searchQuery) setIsSearching(true);
              }}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-800/90 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {isSearching && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-900 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-50 max-h-80 overflow-y-auto">
              <div className="p-2 border-b border-slate-800 text-[11px] font-medium text-slate-400 flex justify-between">
                <span>Hasil Pencarian ({searchResults.length})</span>
                <button
                  onClick={() => setIsSearching(false)}
                  className="hover:text-white cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Tidak ditemukan permohonan sesuai kata kunci.
                </div>
              ) : (
                searchResults.map(req => (
                  <div
                    key={req.id}
                    onClick={() => {
                      setSelectedRequestId(req.id);
                      setIsSearching(false);
                      setSearchQuery('');
                    }}
                    className="p-2.5 hover:bg-slate-800/80 cursor-pointer border-b border-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono font-medium text-blue-400">
                        {req.ticketNumber}
                      </span>
                      <span className="text-[10px] text-slate-400">{req.status}</span>
                    </div>
                    <div className="text-xs font-medium text-slate-200">{req.serviceName}</div>
                    <div className="text-[11px] text-slate-400">
                      Pemohon: {req.applicantName} ({req.applicantClassOrYear})
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => {
              setShowMobileSearch(!showMobileSearch);
              setShowNotifMenu(false);
              setShowRoleMenu(false);
            }}
            className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
            title="Cari Tiket atau Surat"
            aria-label="Cari Tiket atau Surat"
          >
            {showMobileSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {/* Quick Verifikasi E-Surat QR/Token button */}
          <button
            onClick={() => setOpenVerificationModal(true)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 border border-emerald-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Verifikasi Keaslian Surat Digital via Token/QR"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Verifikasi Surat</span>
          </button>

          {/* Docker & Backend Architecture Guide */}
          <button
            onClick={() => setOpenDockerDocsModal(true)}
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Dokumentasi Docker Desktop Windows & Backend Golang"
          >
            <Terminal className="w-4 h-4 text-blue-400" />
            <span>Docker & API</span>
          </button>

          {/* Notification Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifMenu(!showNotifMenu);
                setShowRoleMenu(false);
                setShowMobileSearch(false);
              }}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
              title="Notifikasi"
              aria-label="Notifikasi"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifMenu && (
              <div className="fixed inset-x-3 top-15 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">Notifikasi Masuk</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded tabular-nums">
                        {unreadCount} Baru
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-blue-400 hover:text-blue-300 cursor-pointer"
                    >
                      Tandai Semua Dibaca
                    </button>
                  )}
                </div>

                <div className="p-2.5 bg-slate-950/60 border-b border-slate-800">
                  <PushNotificationCard variant="compact" />
                </div>

                <div className="max-h-72 sm:max-h-80 overflow-y-auto divide-y divide-slate-800">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Tidak ada notifikasi aktif saat ini.
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => {
                          markNotificationRead(notif.id);
                          if (notif.requestId) {
                            setSelectedRequestId(notif.requestId);
                          }
                          setShowNotifMenu(false);
                        }}
                        className={`p-3 text-xs hover:bg-slate-800/70 cursor-pointer transition-colors ${
                          !notif.read ? 'bg-blue-950/30' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 shrink-0">
                            {notif.type === 'DOCUMENT_ISSUED' && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            )}
                            {notif.type === 'APPROVAL_REQUIRED' && (
                              <Clock className="w-4 h-4 text-amber-400" />
                            )}
                            {notif.type === 'REVISION_REQUIRED' && (
                              <AlertCircle className="w-4 h-4 text-red-400" />
                            )}
                            {notif.type === 'STATUS_CHANGE' && (
                              <FileText className="w-4 h-4 text-blue-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-slate-200">{notif.title}</div>
                            <p className="text-slate-400 text-[11px] mt-0.5 leading-snug">
                              {notif.message}
                            </p>
                            <span className="text-[10px] text-slate-500 block mt-1 tabular-nums">
                              {notif.createdAt}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowRoleMenu(!showRoleMenu);
                setShowNotifMenu(false);
                setShowMobileSearch(false);
              }}
              className="flex items-center gap-2 pl-2 pr-2 sm:pr-2.5 py-1.5 min-h-[40px] rounded-lg bg-slate-800 hover:bg-slate-700/80 border border-slate-700 transition-colors text-left cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {currentUser.name.charAt(0)}
              </div>
              <div className="hidden sm:block max-w-[140px]">
                <div className="text-xs font-semibold text-white leading-tight truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-blue-400 font-medium leading-tight truncate">
                  {currentRole.replace('_', ' ')}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 p-3 space-y-3">
                <div className="border-b border-slate-800 pb-2.5">
                  <div className="font-bold text-white text-xs">{currentUser.name}</div>
                  <div className="text-[11px] text-blue-400 font-semibold mt-0.5">
                    {currentRole.replace('_', ' ')}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-1 truncate">
                    {currentUser.email}
                  </div>
                  {currentUser.nisn && (
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5 tabular-nums">
                      NISN: {currentUser.nisn} ({currentUser.classOrGradYear})
                    </div>
                  )}
                  {currentUser.nip && (
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5 tabular-nums">
                      NIP: {currentUser.nip}
                    </div>
                  )}
                </div>

                <div>
                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      logout();
                    }}
                    className="w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center gap-2 text-rose-400 hover:text-white hover:bg-rose-900/60 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar dari Akun (Logout)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {showMobileSearch && (
        <div className="md:hidden px-3 pb-3 pt-1 border-t border-slate-800 bg-slate-900 relative">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              placeholder="Cari nomor tiket, nama pemohon, atau no surat..."
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => {
                if (searchQuery) setIsSearching(true);
              }}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {isSearching && (
            <div className="mt-2 bg-slate-950 border border-slate-700 rounded-lg shadow-xl overflow-hidden max-h-72 overflow-y-auto">
              <div className="p-2 border-b border-slate-800 text-[11px] font-medium text-slate-400 flex justify-between">
                <span>Hasil Pencarian ({searchResults.length})</span>
                <button
                  onClick={() => setIsSearching(false)}
                  className="hover:text-white cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Tidak ditemukan permohonan sesuai kata kunci.
                </div>
              ) : (
                searchResults.map(req => (
                  <div
                    key={req.id}
                    onClick={() => {
                      setSelectedRequestId(req.id);
                      setIsSearching(false);
                      setShowMobileSearch(false);
                      setSearchQuery('');
                    }}
                    className="p-3 hover:bg-slate-800/80 cursor-pointer border-b border-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono font-medium text-blue-400">
                        {req.ticketNumber}
                      </span>
                      <span className="text-[10px] text-slate-400">{req.status}</span>
                    </div>
                    <div className="text-xs font-medium text-slate-200">{req.serviceName}</div>
                    <div className="text-[11px] text-slate-400">
                      Pemohon: {req.applicantName} ({req.applicantClassOrYear})
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
