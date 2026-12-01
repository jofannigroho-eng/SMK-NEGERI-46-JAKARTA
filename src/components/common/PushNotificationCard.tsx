import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  BellRing, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { 
  isNotificationSupported, 
  getNotificationPermission, 
  requestNotificationPermission, 
  sendPushNotification 
} from '../../utils/pushNotification';

interface PushNotificationCardProps {
  variant?: 'banner' | 'card' | 'compact';
  className?: string;
}

export const PushNotificationCard: React.FC<PushNotificationCardProps> = ({
  variant = 'card',
  className = '',
}) => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [supported, setSupported] = useState<boolean>(true);
  const [isRequesting, setIsRequesting] = useState<boolean>(false);
  const [testSent, setTestSent] = useState<boolean>(false);

  useEffect(() => {
    setSupported(isNotificationSupported());
    setPermission(getNotificationPermission());
  }, []);

  const handleEnable = async () => {
    setIsRequesting(true);
    const newPerm = await requestNotificationPermission();
    setPermission(newPerm);
    setIsRequesting(false);
  };

  const handleTest = () => {
    sendPushNotification({
      title: '🔔 Uji Notifikasi SMK Negeri 46 Jakarta',
      body: 'Notifikasi push Anda aktif! Kabar pembaruan persuratan akan langsung muncul di layar perangkat Anda.',
      tag: 'smkn46-test',
    });
    setTestSent(true);
    setTimeout(() => setTestSent(false), 4000);
  };

  if (!supported) return null;

  // COMPACT VARIANT (for Header or Dropdowns)
  if (variant === 'compact') {
    if (permission === 'granted') {
      return (
        <div className={`p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-center justify-between text-xs text-emerald-300 ${className}`}>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-[11px]">Notifikasi Push Aktif</span>
          </div>
          <button
            onClick={handleTest}
            className="text-[10px] font-bold text-emerald-200 hover:text-white bg-emerald-800/60 px-2 py-0.5 rounded cursor-pointer transition-colors"
          >
            {testSent ? '✓ Terkirim' : 'Uji Notifikasi'}
          </button>
        </div>
      );
    }

    if (permission === 'denied') {
      return (
        <div className={`p-2 rounded-xl bg-slate-800 border border-slate-700 text-[10px] text-slate-400 ${className}`}>
          Izin notifikasi dinonaktifkan di browser. Buka setelan browser untuk mengaktifkan.
        </div>
      );
    }

    return (
      <div className={`p-2.5 rounded-xl bg-blue-950/50 border border-blue-800/60 flex items-center justify-between gap-2 text-xs text-blue-200 ${className}`}>
        <div className="flex items-center gap-2">
          <Bell className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span className="text-[11px] leading-tight">Aktifkan notifikasi layar untuk update surat</span>
        </div>
        <button
          onClick={handleEnable}
          disabled={isRequesting}
          className="text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1 rounded-lg shrink-0 cursor-pointer transition-colors"
        >
          {isRequesting ? '...' : 'Aktifkan'}
        </button>
      </div>
    );
  }

  // BANNER / CARD VARIANT (For Dashboard)
  if (permission === 'granted') {
    return (
      <div className={`p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-emerald-50/50 border border-emerald-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-xs sm:text-sm">Notifikasi Push Perangkat Aktif</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Terhubung
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Pemberitahuan perubahan status surat akan otomatis muncul di layar HP atau laptop Anda.
            </p>
          </div>
        </div>

        <button
          onClick={handleTest}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold text-xs transition-colors shadow-2xs shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>{testSent ? 'Notifikasi Terkirim ke Layar!' : 'Uji Notifikasi Sekarang'}</span>
        </button>
      </div>
    );
  }

  if (permission === 'denied') {
    return (
      <div className={`p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 text-xs flex items-start gap-3 ${className}`}>
        <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold text-slate-800 text-xs block">Izin Notifikasi Diblokir di Browser</span>
          <p className="text-[11px] text-slate-500">
            Anda dapat mengizinkan notifikasi melalui ikon gembok di bilah alamat browser agar update surat bisa masuk ke layar.
          </p>
        </div>
      </div>
    );
  }

  // Default: Prompt to enable
  return (
    <div className={`p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50/40 to-white border border-blue-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}>
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Bell className="w-5 h-5 animate-bounce" />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 text-xs sm:text-sm">Aktifkan Notifikasi Push Layar</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
              Rekomendasi
            </span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed max-w-xl">
            Dapatkan kabar langsung di layar HP atau laptop saat surat diverifikasi, ditandatangani Kepala Sekolah, atau siap diambil tanpa perlu cek manual berulang kali.
          </p>
        </div>
      </div>

      <button
        onClick={handleEnable}
        disabled={isRequesting}
        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs hover:shadow transition-all shrink-0 cursor-pointer flex items-center justify-center gap-2"
      >
        <Bell className="w-4 h-4" />
        <span>{isRequesting ? 'Meminta Izin...' : 'Aktifkan Notifikasi (1 Klik)'}</span>
      </button>
    </div>
  );
};
