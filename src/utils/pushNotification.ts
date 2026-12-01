/**
 * Web Push Notification Service for SMK Negeri 46 Jakarta
 * Uses the browser-standard Notification API with sound & icon support
 */

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return 'denied';
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      sendPushNotification({
        title: '🔔 Notifikasi Push Aktif!',
        body: 'Selamat! Anda akan menerima kabar langsung setiap kali status surat Anda diperbarui.',
        tag: 'smkn46-welcome'
      });
    }
    return permission;
  } catch (err) {
    console.error('Gagal meminta izin notifikasi:', err);
    return 'denied';
  }
}

export function sendPushNotification(options: {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  data?: any;
  onClick?: () => void;
}) {
  if (!isNotificationSupported()) return;
  if (Notification.permission !== 'granted') return;

  try {
    const notif = new Notification(options.title, {
      body: options.body,
      icon: options.icon || '/assets/aistudio/Screenshot_2026-10-19_220856_51428fa2.png',
      badge: '/assets/aistudio/Screenshot_2026-10-19_220856_51428fa2.png',
      tag: options.tag || 'smkn46-esurat',
      data: options.data,
    });

    if (options.onClick) {
      notif.onclick = () => {
        window.focus();
        options.onClick?.();
        notif.close();
      };
    }
  } catch (err) {
    console.warn('Native notification execution error:', err);
  }
}
