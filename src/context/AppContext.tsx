import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  UserRole,
  UserProfile,
  ServiceRequest,
  ServiceCatalogItem,
  LetterTemplate,
  IssuedDocument,
  IncomingLetter,
  OutgoingLetter,
  Disposition,
  ExpeditionLog,
  NotificationItem,
  AuditLog,
  SchoolSettings,
  Attachment,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_SERVICE_CATALOG,
  INITIAL_LETTER_TEMPLATES,
  INITIAL_ISSUED_DOCUMENTS,
  INITIAL_SERVICE_REQUESTS,
  INITIAL_INCOMING_LETTERS,
  INITIAL_OUTGOING_LETTERS,
  INITIAL_DISPOSITIONS,
  INITIAL_EXPEDITIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SCHOOL_SETTINGS,
} from '../data/mockData';
import { sendPushNotification } from '../utils/pushNotification';
import { auth, googleProvider } from '../firebase';
import {
  isBootstrappedAdminUser,
  lookupPublicVerificationToken,
  markNotificationReadInFirestore,
  saveAuditLogToFirestore,
  saveDispositionToFirestore,
  saveExpeditionToFirestore,
  saveIncomingLetterToFirestore,
  saveIssuedDocumentToFirestore,
  saveLetterTemplateToFirestore,
  saveNotificationToFirestore,
  saveOutgoingLetterToFirestore,
  saveSchoolSettingsToFirestore,
  saveServiceRequestToFirestore,
  seedInitialFirestoreDataIfEmpty,
  subscribeAuthenticatedCollections,
  subscribePublicSchoolData,
  syncFirebaseUserProfile,
  updateUserRoleInFirestore,
} from '../services/firestoreService';

const STORAGE_KEY_PREFIX = 'schoolserve_v1_';

interface AppContextType {
  isLoggedIn: boolean;
  isFirebaseAuth: boolean;
  loginAsRole: (role: UserRole) => void;
  loginWithCredentials: (
    usernameOrEmail: string,
    password: string
  ) => { success: boolean; error?: string; user?: UserProfile };
  loginWithGoogle: () => Promise<{
    success: boolean;
    error?: string;
    unauthorizedDomain?: string;
    user?: UserProfile;
  }>;
  registerStudent: (data: {
    name: string;
    username: string;
    password: string;
    nisn?: string;
    className?: string;
    phone?: string;
    email?: string;
  }) => { success: boolean; error?: string; user?: UserProfile };
  logout: () => void;
  currentRole: UserRole;
  currentUser: UserProfile;
  switchRole: (role: UserRole) => void;
  serviceRequests: ServiceRequest[];
  serviceCatalog: ServiceCatalogItem[];
  letterTemplates: LetterTemplate[];
  issuedDocuments: IssuedDocument[];
  incomingLetters: IncomingLetter[];
  outgoingLetters: OutgoingLetter[];
  dispositions: Disposition[];
  expeditions: ExpeditionLog[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  schoolSettings: SchoolSettings;
  registeredUsers: UserProfile[];
  firestoreUsers: UserProfile[];
  updateUserAccess: (userId: string, role: UserRole, activeStatus: boolean) => void;

  // Service Request actions
  createServiceRequest: (data: {
    serviceId: string;
    formValues: Record<string, string>;
    attachments: { name: string; sizeBytes: number; mimeType: string; requirementName?: string }[];
  }) => ServiceRequest;

  verifyRequestByTU: (requestId: string, notes?: string) => void;
  requestRevision: (requestId: string, reason: string) => void;
  submitRevision: (
    requestId: string,
    newAttachments: { name: string; sizeBytes: number; mimeType: string; requirementName?: string }[]
  ) => void;
  forwardToApproval: (requestId: string) => void;
  approveRequest: (requestId: string, notes?: string, signatureDataUrl?: string) => void;
  rejectRequest: (requestId: string, reason: string) => void;
  issueOfficialLetter: (requestId: string, customLetterNumber?: string) => IssuedDocument;
  assignOfficer: (requestId: string, officerName: string, officerId: string) => void;

  // Letters & Dispositions
  addIncomingLetter: (letter: Omit<IncomingLetter, 'id' | 'agendaNumber'>) => void;
  addOutgoingLetter: (letter: {
    letterNumber?: string;
    recipient: string;
    subject: string;
    sendDate?: string;
    category: string;
    signedBy?: string;
  }) => OutgoingLetter;
  addDisposition: (disp: Omit<Disposition, 'id' | 'status' | 'createdAt'>) => void;
  updateDispositionStatus: (id: string, status: Disposition['status'], responseNotes?: string) => void;
  addExpedition: (data: Omit<ExpeditionLog, 'id' | 'receiptNumber'>) => ExpeditionLog;

  // Notifications & Audit
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addAuditLog: (action: string, entityType: string, entityId: string, details: string) => void;

  // Verification & Settings
  verifyDocumentByToken: (token: string) => IssuedDocument | undefined;
  verifyDocumentByTokenAsync: (token: string) => Promise<IssuedDocument | undefined>;
  updateSchoolSettings: (settings: Partial<SchoolSettings>) => void;
  updateLetterTemplate: (template: LetterTemplate) => void;
  resetToInitialData: () => void;

  // Modals & Active View helpers
  selectedRequestId: string | null;
  setSelectedRequestId: (id: string | null) => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
  openVerificationModal: boolean;
  setOpenVerificationModal: (open: boolean) => void;
  verificationModalToken: string | null;
  setVerificationModalToken: (token: string | null) => void;
  openVerificationWithToken: (token: string) => void;
  openDockerDocsModal: boolean;
  setOpenDockerDocsModal: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function sanitizeStorageItem<T>(jsonStr: string, defaultValue: T): T {
  try {
    const cleaned = jsonStr
      .replace(/SMAN1-JKT/g, 'SMKN46-JKT')
      .replace(/SMAN1/g, 'SMKN46')
      .replace(/SMA NEGERI 1 NUSANTARA JAKARTA/gi, 'SMK NEGERI 46 JAKARTA')
      .replace(/SMAN 1 NUSANTARA JAKARTA/gi, 'SMK NEGERI 46 JAKARTA')
      .replace(/SMA NEGERI 1/gi, 'SMK NEGERI 46')
      .replace(/SMAN 1/gi, 'SMKN 46')
      .replace(/SMA Negeri 1/gi, 'SMK Negeri 46')
      .replace(/SMKN NEGERI 46 JAKARTA/g, 'SMK NEGERI 46 JAKARTA')
      .replace(/SMKN 46 JAKARTA/g, 'SMK NEGERI 46 JAKARTA')
      .replace(/sman1nusantara\.sch\.id/gi, 'smkn46jakarta.sch.id')
      .replace(/siswa\.sman1nusantara/gi, 'siswa.smkn46jakarta')
      .replace(/20103507/g, '20103785');
    return JSON.parse(cleaned);
  } catch {
    return defaultValue;
  }
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(STORAGE_KEY_PREFIX + key);
    return item ? sanitizeStorageItem<T>(item, defaultValue) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firebaseProfile, setFirebaseProfile] = useState<UserProfile | null>(null);
  const [fatalFirestoreError, setFatalFirestoreError] = useState<Error | null>(null);
  const authUnsubRef = useRef<(() => void)[]>([]);

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() =>
    loadFromStorage<boolean>('is_logged_in', false)
  );

  const [currentRole, setCurrentRole] = useState<UserRole>(() =>
    loadFromStorage<UserRole>('role', 'SISWA')
  );

  const [users, setUsers] = useState<UserProfile[]>(() =>
    loadFromStorage<UserProfile[]>('school_users', INITIAL_USERS)
  );
  const [firestoreUsers, setFirestoreUsers] = useState<UserProfile[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    loadFromStorage<string | null>('current_user_id', null)
  );

  const currentUser =
    firebaseProfile ||
    (currentUserId ? users.find((u) => u.id === currentUserId) : null) ||
    users.find((u) => u.role === currentRole) ||
    users[0];

  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(() =>
    loadFromStorage<ServiceRequest[]>('service_requests', INITIAL_SERVICE_REQUESTS)
  );

  const [serviceCatalog, setServiceCatalog] = useState<ServiceCatalogItem[]>(() =>
    loadFromStorage<ServiceCatalogItem[]>('service_catalog', INITIAL_SERVICE_CATALOG)
  );

  const [letterTemplates, setLetterTemplates] = useState<LetterTemplate[]>(() =>
    loadFromStorage<LetterTemplate[]>('letter_templates', INITIAL_LETTER_TEMPLATES)
  );

  const [issuedDocuments, setIssuedDocuments] = useState<IssuedDocument[]>(() =>
    loadFromStorage<IssuedDocument[]>('issued_documents', INITIAL_ISSUED_DOCUMENTS)
  );

  const [incomingLetters, setIncomingLetters] = useState<IncomingLetter[]>(() =>
    loadFromStorage<IncomingLetter[]>('incoming_letters', INITIAL_INCOMING_LETTERS)
  );

  const [outgoingLetters, setOutgoingLetters] = useState<OutgoingLetter[]>(() =>
    loadFromStorage<OutgoingLetter[]>('outgoing_letters', INITIAL_OUTGOING_LETTERS)
  );

  const [dispositions, setDispositions] = useState<Disposition[]>(() =>
    loadFromStorage<Disposition[]>('dispositions', INITIAL_DISPOSITIONS)
  );

  const [expeditions, setExpeditions] = useState<ExpeditionLog[]>(() =>
    loadFromStorage<ExpeditionLog[]>('expeditions', INITIAL_EXPEDITIONS)
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadFromStorage<NotificationItem[]>('notifications', INITIAL_NOTIFICATIONS)
  );

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() =>
    loadFromStorage<AuditLog[]>('audit_logs', INITIAL_AUDIT_LOGS)
  );

  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>(() => {
    const stored = loadFromStorage<SchoolSettings>('school_settings', INITIAL_SCHOOL_SETTINGS);
    if (!stored || stored.name.includes('SMA NEGERI 1') || stored.name.includes('SMAN 1')) {
      return INITIAL_SCHOOL_SETTINGS;
    }
    if (stored.npsn === '20103507') {
      return { ...stored, npsn: '20103785' };
    }
    return stored;
  });

  // UI state
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [activeNavTab, setActiveNavTab] = useState<string>('dashboard');
  const [openVerificationModal, setOpenVerificationModal] = useState<boolean>(false);
  const [verificationModalToken, setVerificationModalToken] = useState<string | null>(null);
  const [openDockerDocsModal, setOpenDockerDocsModal] = useState<boolean>(false);

  const runFirestoreWrite = (fn: () => Promise<void>) => {
    if (!auth.currentUser) return;
    fn().catch((err) => {
      setFatalFirestoreError(err instanceof Error ? err : new Error(String(err)));
    });
  };

  // Subscribe to public institutional config + service catalog
  useEffect(() => {
    const unsubs = subscribePublicSchoolData({
      onSchoolSettings: (s) => setSchoolSettings(s),
      onServiceCatalog: (items) => setServiceCatalog(items),
    });
    return () => {
      unsubs.forEach((u) => u());
    };
  }, []);

  // Firebase Auth listener + real-time Firestore collection sync
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      authUnsubRef.current.forEach((u) => u());
      authUnsubRef.current = [];

      setFirebaseUser(fbUser);
      if (!fbUser) {
        setFirebaseProfile(null);
        return;
      }

      try {
        const profile = await syncFirebaseUserProfile(fbUser);
        setFirebaseProfile(profile);
        setCurrentRole(profile.role);
        setCurrentUserId(profile.id);
        setIsLoggedIn(true);
        saveToStorage('is_logged_in', true);
        saveToStorage('role', profile.role);
        saveToStorage('current_user_id', profile.id);

        if (isBootstrappedAdminUser(fbUser)) {
          await seedInitialFirestoreDataIfEmpty(fbUser);
        }

        const unsubs = subscribeAuthenticatedCollections(fbUser, {
          onUsers: (items) => setFirestoreUsers(items),
          onTemplates: (items) => setLetterTemplates(items),
          onRequests: (items) => setServiceRequests(items),
          onIssuedDocs: (items) => setIssuedDocuments(items),
          onIncoming: (items) => setIncomingLetters(items),
          onOutgoing: (items) => setOutgoingLetters(items),
          onDispositions: (items) => setDispositions(items),
          onExpeditions: (items) => setExpeditions(items),
          onNotifications: (items) => setNotifications(items),
          onAuditLogs: (items) => setAuditLogs(items),
        });
        authUnsubRef.current = unsubs;
      } catch (err) {
        setFatalFirestoreError(err instanceof Error ? err : new Error(String(err)));
      }
    });

    return () => {
      unsubAuth();
      authUnsubRef.current.forEach((u) => u());
      authUnsubRef.current = [];
    };
  }, []);

  if (fatalFirestoreError) {
    throw fatalFirestoreError;
  }

  const openVerificationWithToken = (token: string) => {
    setVerificationModalToken(token.trim().toUpperCase());
    setOpenVerificationModal(true);
  };

  // Sync to localStorage
  useEffect(() => { saveToStorage('role', currentRole); }, [currentRole]);
  useEffect(() => { saveToStorage('service_requests', serviceRequests); }, [serviceRequests]);
  useEffect(() => { saveToStorage('service_catalog', serviceCatalog); }, [serviceCatalog]);
  useEffect(() => { saveToStorage('letter_templates', letterTemplates); }, [letterTemplates]);
  useEffect(() => { saveToStorage('issued_documents', issuedDocuments); }, [issuedDocuments]);
  useEffect(() => { saveToStorage('incoming_letters', incomingLetters); }, [incomingLetters]);
  useEffect(() => { saveToStorage('outgoing_letters', outgoingLetters); }, [outgoingLetters]);
  useEffect(() => { saveToStorage('dispositions', dispositions); }, [dispositions]);
  useEffect(() => { saveToStorage('expeditions', expeditions); }, [expeditions]);
  useEffect(() => { saveToStorage('notifications', notifications); }, [notifications]);
  useEffect(() => { saveToStorage('audit_logs', auditLogs); }, [auditLogs]);
  useEffect(() => { saveToStorage('school_settings', schoolSettings); }, [schoolSettings]);

  const addAuditLog = (action: string, entityType: string, entityId: string, details: string) => {
    const newLog: AuditLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentRole,
      action,
      entityType,
      entityId,
      ipAddress: '192.168.1.' + Math.floor(Math.random() * 80 + 10),
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    if (auth.currentUser) {
      const actorUid = auth.currentUser.uid;
      runFirestoreWrite(() => saveAuditLogToFirestore(newLog, actorUid));
    }
  };

  const loginAsRole = (role: UserRole) => {
    setCurrentRole(role);
    const matchingUser = users.find((u) => u.role === role);
    if (matchingUser) {
      setCurrentUserId(matchingUser.id);
      saveToStorage('current_user_id', matchingUser.id);
    }
    setIsLoggedIn(true);
    saveToStorage('is_logged_in', true);
    saveToStorage('role', role);
    addAuditLog('LOGIN', 'UserSession', role, `Masuk ke sistem sebagai ${role}`);
  };

  const loginWithGoogle = async (): Promise<{
    success: boolean;
    error?: string;
    unauthorizedDomain?: string;
    user?: UserProfile;
  }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await syncFirebaseUserProfile(cred.user);
      setFirebaseUser(cred.user);
      setFirebaseProfile(profile);
      setCurrentRole(profile.role);
      setCurrentUserId(profile.id);
      setIsLoggedIn(true);
      saveToStorage('is_logged_in', true);
      saveToStorage('role', profile.role);
      saveToStorage('current_user_id', profile.id);
      return { success: true, user: profile };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.';
      if (msg.includes('auth/popup-closed-by-user')) {
        return { success: false, error: 'Jendela login Google ditutup sebelum selesai.' };
      }
      if (msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'domain hosting';
        return {
          success: false,
          unauthorizedDomain: host,
          error: `Domain "${host}" belum diizinkan di Firebase Authentication. Tambahkan domain tersebut di Firebase Console -> Authentication -> Settings -> Authorized domains.`,
        };
      }
      return { success: false, error: msg };
    }
  };

  const loginWithCredentials = (
    usernameOrEmail: string,
    password: string
  ): { success: boolean; error?: string; user?: UserProfile } => {
    const term = usernameOrEmail.trim().toLowerCase();
    const cleanRaw = usernameOrEmail.trim();

    const foundUser = users.find(
      (u) =>
        u.email.toLowerCase() === term ||
        (u.username && u.username.toLowerCase() === term) ||
        (u.nisn && u.nisn === cleanRaw) ||
        (u.nip && u.nip.replace(/\s+/g, '') === cleanRaw.replace(/\s+/g, ''))
    );

    if (!foundUser) {
      addAuditLog('LOGIN_GAGAL', 'UserSession', term, 'Nama pengguna/identitas tidak terdaftar');
      return {
        success: false,
        error: 'Nama pengguna, email, atau nomor induk tidak terdaftar dalam sistem.',
      };
    }

    if (!foundUser.activeStatus) {
      return {
        success: false,
        error: 'Akun ini sedang tidak aktif. Silakan hubungi Administrator SIM Sekolah.',
      };
    }

    const expectedPassword = foundUser.password || 'SchoolServe@2026';
    if (password !== expectedPassword) {
      addAuditLog('LOGIN_GAGAL', 'UserSession', foundUser.id, 'Kata sandi tidak sesuai');
      return { success: false, error: 'Kata sandi salah. Harap periksa huruf besar/kecil Anda.' };
    }

    setCurrentRole(foundUser.role);
    setCurrentUserId(foundUser.id);
    setIsLoggedIn(true);
    saveToStorage('current_user_id', foundUser.id);
    saveToStorage('is_logged_in', true);
    saveToStorage('role', foundUser.role);
    addAuditLog(
      'LOGIN_BERHASIL',
      'UserSession',
      foundUser.id,
      `Pengguna ${foundUser.name} (${foundUser.role}) berhasil masuk`
    );

    return { success: true, user: foundUser };
  };

  const registerStudent = (data: {
    name: string;
    username: string;
    password: string;
    nisn?: string;
    className?: string;
    phone?: string;
    email?: string;
  }): { success: boolean; error?: string; user?: UserProfile } => {
    const cleanName = data.name.trim();
    const cleanUsername = (data.username || cleanName.toLowerCase().replace(/\s+/g, '')).trim();
    const cleanPassword = data.password.trim();

    if (!cleanName) {
      return { success: false, error: 'Nama lengkap wajib diisi.' };
    }
    if (!cleanPassword || cleanPassword.length < 4) {
      return { success: false, error: 'Kata sandi minimal 4 karakter.' };
    }

    const exists = users.some(
      (u) =>
        (u.username && u.username.toLowerCase() === cleanUsername.toLowerCase()) ||
        (data.nisn && u.nisn && u.nisn === data.nisn.trim())
    );

    if (exists) {
      return {
        success: false,
        error:
          'Nama pengguna atau NISN sudah terdaftar. Silakan masuk langsung menggunakan kata sandi Anda.',
      };
    }

    const newId = `user-siswa-${Date.now()}`;
    const generatedNisn =
      data.nisn?.trim() || `00${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newStudentUser: UserProfile = {
      id: newId,
      name: cleanName,
      username: cleanUsername,
      password: cleanPassword,
      role: 'SISWA',
      email: data.email?.trim() || `${cleanUsername}@siswa.smkn46jakarta.sch.id`,
      nisn: generatedNisn,
      classOrGradYear: data.className?.trim() || 'X PPLG',
      phone: data.phone?.trim() || '0812-3456-7890',
      activeStatus: true,
    };

    const updatedUsers = [...users, newStudentUser];
    setUsers(updatedUsers);
    saveToStorage('school_users', updatedUsers);

    setCurrentRole('SISWA');
    setCurrentUserId(newId);
    setIsLoggedIn(true);
    saveToStorage('current_user_id', newId);
    saveToStorage('is_logged_in', true);
    saveToStorage('role', 'SISWA');
    addAuditLog(
      'REGISTER_SISWA',
      'UserManagement',
      newId,
      `Siswa baru ${cleanName} (${generatedNisn}) berhasil membuat akun`
    );

    return { success: true, user: newStudentUser };
  };

  const logout = () => {
    addAuditLog('LOGOUT', 'UserSession', currentRole, `Keluar dari sistem`);
    setIsLoggedIn(false);
    setCurrentUserId(null);
    setFirebaseProfile(null);
    saveToStorage('is_logged_in', false);
    saveToStorage('current_user_id', null);
    if (auth.currentUser) {
      void signOut(auth);
    }
  };

  const switchRole = (newRole: UserRole) => {
    setCurrentRole(newRole);
    addAuditLog('GANTI_ROLE', 'UserSession', newRole, `Beralih ke peran ${newRole}`);
  };

  const notify = (
    title: string,
    message: string,
    type: NotificationItem['type'],
    targetRoles: UserRole[],
    targetUserId?: string,
    requestId?: string
  ) => {
    const newNotif: NotificationItem = {
      id: 'notif-' + Date.now(),
      title,
      message,
      type,
      requestId,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      read: false,
      targetRoles,
      targetUserId,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    if (auth.currentUser) {
      const targetUid = auth.currentUser.uid;
      runFirestoreWrite(() => saveNotificationToFirestore(newNotif, targetUid));
    }

    sendPushNotification({
      title: `🔔 ${title}`,
      body: message,
      tag: requestId || 'smkn46-esurat',
    });
  };

  const createServiceRequest = (data: {
    serviceId: string;
    formValues: Record<string, string>;
    attachments: { name: string; sizeBytes: number; mimeType: string; requirementName?: string }[];
  }): ServiceRequest => {
    const service = serviceCatalog.find((s) => s.id === data.serviceId);
    if (!service) throw new Error('Layanan tidak ditemukan');

    const now = new Date();
    const timestampStr = now.toISOString().replace('T', ' ').substring(0, 19);
    const dateCode = now.getFullYear().toString() + (now.getMonth() + 1).toString().padStart(2, '0');
    const seq = (serviceRequests.length + 1).toString().padStart(4, '0');
    const ticketNumber = `TKT-${dateCode}-${seq}`;

    const slaDue = new Date(now.getTime() + service.slaDays * 24 * 60 * 60 * 1000);
    const slaDueDate = slaDue.toISOString().replace('T', ' ').substring(0, 19);

    const attachmentsMapped: Attachment[] = data.attachments.map((att, idx) => ({
      id: `att-${Date.now()}-${idx}`,
      name: att.name,
      sizeBytes: att.sizeBytes,
      mimeType: att.mimeType,
      url: '#',
      uploadTime: timestampStr,
      hash: Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2),
      requirementName: att.requirementName,
      verified: false,
    }));

    const newRequest: ServiceRequest = {
      id: 'req-' + Date.now(),
      ticketNumber,
      serviceId: service.id,
      serviceName: service.name,
      serviceCategory: service.category,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentRole,
      applicantIdentifier: currentUser.nisn || currentUser.nip || '0000000000',
      applicantClassOrYear: currentUser.classOrGradYear || '-',
      applicantPhone: currentUser.phone || '0812-0000-0000',
      applicantEmail: currentUser.email,
      createdAt: timestampStr,
      updatedAt: timestampStr,
      status: 'SUBMITTED',
      assignedOfficerName: 'Siti Rahmawati, S.AP',
      assignedOfficerId: 'user-tu-1',
      slaDueDate,
      formValues: data.formValues,
      attachments: attachmentsMapped,
      statusHistory: [
        {
          id: 'hist-' + Date.now(),
          actorId: currentUser.id,
          actorName: currentUser.name,
          actorRole: currentRole,
          timestamp: timestampStr,
          toStatus: 'SUBMITTED',
          note: `Permohonan baru ${service.name} diajukan oleh pemohon`,
        },
      ],
      approvals: [
        ...(service.requiresTeacherVerification
          ? [
              {
                id: 'appr-t-' + Date.now(),
                stepNumber: 1,
                stepName: 'Verifikasi Guru / Wali Kelas',
                approverRole: 'GURU' as UserRole,
                status: 'PENDING' as const,
              },
            ]
          : []),
        {
          id: 'appr-tu-' + Date.now(),
          stepNumber: service.requiresTeacherVerification ? 2 : 1,
          stepName: 'Verifikasi Berkas Tata Usaha',
          approverRole: 'PETUGAS_TU' as UserRole,
          status: 'PENDING' as const,
        },
        ...(service.requiresPrincipalApproval
          ? [
              {
                id: 'appr-p-' + Date.now(),
                stepNumber: service.requiresTeacherVerification ? 3 : 2,
                stepName: 'Pengesahan Kepala Sekolah',
                approverRole: 'KEPALA_SEKOLAH' as UserRole,
                status: 'PENDING' as const,
              },
            ]
          : []),
      ],
    };

    setServiceRequests((prev) => [newRequest, ...prev]);

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      runFirestoreWrite(() => saveServiceRequestToFirestore(newRequest, uid, true));
    }

    addAuditLog(
      'PENGAJUAN_LAYANAN',
      'ServiceRequest',
      newRequest.id,
      `Pengajuan ${newRequest.ticketNumber} (${service.name}) dibuat`
    );
    notify(
      'Permohonan Baru Masuk',
      `Tiket ${ticketNumber}: ${service.name} oleh ${currentUser.name} menunggu verifikasi.`,
      'APPROVAL_REQUIRED',
      ['PETUGAS_TU', 'ADMIN'],
      undefined,
      newRequest.id
    );

    return newRequest;
  };

  const syncUpdatedRequestToFirestore = (updated: ServiceRequest) => {
    if (!auth.currentUser) return;
    const uid = (updated as ServiceRequest & { applicantUid?: string }).applicantUid || auth.currentUser.uid;
    runFirestoreWrite(() => saveServiceRequestToFirestore(updated, uid, false));
  };

  const verifyRequestByTU = (requestId: string, notes?: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const updatedAttachments = req.attachments.map((att) => ({ ...att, verified: true }));
        const updatedApprovals = req.approvals.map((appr) => {
          if (appr.approverRole === 'PETUGAS_TU') {
            return {
              ...appr,
              status: 'APPROVED' as const,
              approverName: currentUser.name,
              notes: notes || 'Berkas valid dan lengkap',
              actionTime: timestamp,
            };
          }
          return appr;
        });

        updatedReq = {
          ...req,
          status: 'VERIFIED',
          updatedAt: timestamp,
          attachments: updatedAttachments,
          approvals: updatedApprovals,
          statusHistory: [
            ...req.statusHistory,
            {
              id: 'hist-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: req.status,
              toStatus: 'VERIFIED',
              note: notes || 'Berkas persyaratan telah diperiksa dan dinyatakan sah',
            },
          ],
        };
        return updatedReq;
      })
    );

    if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);
    addAuditLog('VERIFIKASI_BERKAS', 'ServiceRequest', requestId, `Berkas diverifikasi oleh ${currentUser.name}`);
  };

  const requestRevision = (requestId: string, reason: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        updatedReq = {
          ...req,
          status: 'NEEDS_REVISION',
          revisionNotes: reason,
          updatedAt: timestamp,
          statusHistory: [
            ...req.statusHistory,
            {
              id: 'hist-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: req.status,
              toStatus: 'NEEDS_REVISION',
              note: `Permintaan revisi: ${reason}`,
            },
          ],
        };
        return updatedReq;
      })
    );

    if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);

    const targetReq = serviceRequests.find((r) => r.id === requestId);
    if (targetReq) {
      notify(
        'Perlu Perbaikan Berkas',
        `Tiket ${targetReq.ticketNumber}: Petugas meminta perbaikan dokumen: "${reason}".`,
        'REVISION_REQUIRED',
        [targetReq.applicantRole],
        targetReq.applicantId,
        requestId
      );
    }

    addAuditLog('MINTA_REVISI', 'ServiceRequest', requestId, `Revisi diminta: ${reason}`);
  };

  const submitRevision = (
    requestId: string,
    newAttachments: { name: string; sizeBytes: number; mimeType: string; requirementName?: string }[]
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const mappedNew = newAttachments.map((a, i) => ({
          id: `att-rev-${Date.now()}-${i}`,
          name: a.name,
          sizeBytes: a.sizeBytes,
          mimeType: a.mimeType,
          url: '#',
          uploadTime: timestamp,
          hash: Math.random().toString(36).substring(2),
          requirementName: a.requirementName,
          verified: false,
        }));

        updatedReq = {
          ...req,
          status: 'UNDER_REVIEW',
          attachments: [...req.attachments, ...mappedNew],
          updatedAt: timestamp,
          statusHistory: [
            ...req.statusHistory,
            {
              id: 'hist-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: 'NEEDS_REVISION',
              toStatus: 'UNDER_REVIEW',
              note: 'Pemohon telah mengunggah perbaikan berkas revisi',
            },
          ],
        };
        return updatedReq;
      })
    );

    if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);
    addAuditLog('UNGGAH_REVISI', 'ServiceRequest', requestId, 'Pemohon mengunggah revisi berkas');
  };

  const forwardToApproval = (requestId: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        updatedReq = {
          ...req,
          status: 'PENDING_APPROVAL',
          updatedAt: timestamp,
          statusHistory: [
            ...req.statusHistory,
            {
              id: 'hist-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: req.status,
              toStatus: 'PENDING_APPROVAL',
              note: 'Draft surat diajukan untuk tanda tangan / pengesahan Kepala Sekolah',
            },
          ],
        };
        return updatedReq;
      })
    );

    if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);

    notify(
      'Surat Menunggu Tanda Tangan',
      `Ada permohonan baru yang membutuhkan persetujuan/pengesahan Kepala Sekolah.`,
      'APPROVAL_REQUIRED',
      ['KEPALA_SEKOLAH'],
      undefined,
      requestId
    );
  };

  const approveRequest = (requestId: string, notes?: string, signatureDataUrl?: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const updatedApprovals = req.approvals.map((appr) => {
          if (appr.approverRole === currentRole || currentRole === 'ADMIN') {
            return {
              ...appr,
              status: 'APPROVED' as const,
              approverName: currentUser.name,
              notes: notes || 'Disetujui',
              actionTime: timestamp,
            };
          }
          return appr;
        });

        updatedReq = {
          ...req,
          status: 'APPROVED',
          updatedAt: timestamp,
          principalSignatureDataUrl: signatureDataUrl || req.principalSignatureDataUrl,
          approvals: updatedApprovals,
          statusHistory: [
            ...req.statusHistory,
            {
              id: 'hist-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: req.status,
              toStatus: 'APPROVED',
              note: notes || `Disetujui oleh ${currentUser.name} (${currentRole})`,
            },
          ],
        };
        return updatedReq;
      })
    );

    if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);
    addAuditLog('PERSETUJUAN_SURAT', 'ServiceRequest', requestId, `Disetujui oleh ${currentUser.name}`);
    notify(
      'Surat Telah Disetujui',
      `Permohonan telah disetujui pimpinan dan siap diterbitkan nomor surat resminya oleh TU.`,
      'STATUS_CHANGE',
      ['PETUGAS_TU', 'ADMIN'],
      undefined,
      requestId
    );
  };

  const rejectRequest = (requestId: string, reason: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        updatedReq = {
          ...req,
          status: 'REJECTED',
          rejectionReason: reason,
          updatedAt: timestamp,
          statusHistory: [
            ...req.statusHistory,
            {
              id: 'hist-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: req.status,
              toStatus: 'REJECTED',
              note: `Permohonan ditolak: ${reason}`,
            },
          ],
        };
        return updatedReq;
      })
    );

    if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);

    const targetReq = serviceRequests.find((r) => r.id === requestId);
    if (targetReq) {
      notify(
        'Permohonan Ditolak',
        `Tiket ${targetReq.ticketNumber} tidak dapat disetujui. Alasan: ${reason}`,
        'STATUS_CHANGE',
        [targetReq.applicantRole],
        targetReq.applicantId,
        requestId
      );
    }

    addAuditLog('PENOLAKAN_SURAT', 'ServiceRequest', requestId, `Permohonan ditolak: ${reason}`);
  };

  const issueOfficialLetter = (requestId: string, customLetterNumber?: string): IssuedDocument => {
    const req = serviceRequests.find((r) => r.id === requestId);
    if (!req) throw new Error('Permohonan tidak ditemukan');

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const dateObj = new Date();
    const monthsRoman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const currentMonthRoman = monthsRoman[dateObj.getMonth()];
    const currentYear = dateObj.getFullYear().toString();
    const sequenceNumber = (issuedDocuments.length + 85).toString().padStart(3, '0');

    const service = serviceCatalog.find((s) => s.id === req.serviceId);
    const template = letterTemplates.find((t) => t.code === service?.templateCode) || letterTemplates[0];

    const generatedNumber =
      customLetterNumber ||
      `${template.classificationCode}/${sequenceNumber}/SMKN46-JKT/${currentMonthRoman}/${currentYear}`;
    const tokenRandom = Math.random().toString(36).substring(2, 6).toUpperCase();
    const verificationToken = `VRF-${sequenceNumber}-${tokenRandom}-${currentYear}`;

    const newDoc: IssuedDocument = {
      id: 'doc-iss-' + Date.now(),
      requestId: req.id,
      ticketNumber: req.ticketNumber,
      letterNumber: generatedNumber,
      templateCode: template.code,
      documentTitle: template.name,
      recipientName: req.applicantName,
      recipientIdentifier: req.applicantIdentifier,
      issuedDate: timestamp,
      issuedBy: `${currentUser.name} (${currentRole})`,
      signatoryName: schoolSettings.principalName,
      signatoryNip: schoolSettings.principalNip,
      verificationToken,
      integrityHash:
        'sha256-' + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2),
      fileSizeBytes: 248000,
      status: 'ACTIVE',
      principalSignatureDataUrl: req.principalSignatureDataUrl,
    };

    setIssuedDocuments((prev) => [newDoc, ...prev]);

    const newOutgoing: OutgoingLetter = {
      id: 'out-' + Date.now(),
      agendaNumber: `SK-${currentYear}/${(dateObj.getMonth() + 1).toString().padStart(2, '0')}/${(outgoingLetters.length + 43).toString().padStart(3, '0')}`,
      letterNumber: generatedNumber,
      recipient: req.applicantName,
      subject: `${template.name} an. ${req.applicantName}`,
      sendDate: timestamp.substring(0, 10),
      category: service?.category || 'Kesiswaan',
      signedBy: schoolSettings.principalName,
      status: 'TERKIRIM',
      requestId: req.id,
      verificationToken,
    };
    setOutgoingLetters((prev) => [newOutgoing, ...prev]);

    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        updatedReq = {
          ...r,
          status: 'COMPLETED',
          issuedDocumentId: newDoc.id,
          issuedLetterNumber: generatedNumber,
          verificationToken,
          completedAt: timestamp,
          updatedAt: timestamp,
          statusHistory: [
            ...r.statusHistory,
            {
              id: 'hist-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: r.status,
              toStatus: 'ISSUED',
              note: `Nomor surat resmi ${generatedNumber} diterbitkan dengan token verifikasi ${verificationToken}`,
            },
            {
              id: 'hist-comp-' + Date.now(),
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentRole,
              timestamp,
              fromStatus: 'ISSUED',
              toStatus: 'COMPLETED',
              note: 'Dokumen e-surat siap diunduh, layanan diselesaikan',
            },
          ],
        };
        return updatedReq;
      })
    );

    if (auth.currentUser) {
      const uid = (req as ServiceRequest & { applicantUid?: string }).applicantUid || auth.currentUser.uid;
      const ownerUid = auth.currentUser.uid;
      if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);
      runFirestoreWrite(() => saveIssuedDocumentToFirestore(newDoc, uid));
      runFirestoreWrite(() => saveOutgoingLetterToFirestore(newOutgoing, ownerUid));
    }

    addAuditLog(
      'PENERBITAN_SURAT',
      'IssuedDocument',
      newDoc.id,
      `Menerbitkan surat nomor ${generatedNumber} untuk tiket ${req.ticketNumber}`
    );
    notify(
      'Surat Resmi Telah Terbit!',
      `Surat resmi ${generatedNumber} untuk tiket ${req.ticketNumber} sudah dapat diunduh.`,
      'DOCUMENT_ISSUED',
      [req.applicantRole],
      req.applicantId,
      req.id
    );

    return newDoc;
  };

  const assignOfficer = (requestId: string, officerName: string, officerId: string) => {
    let updatedReq: ServiceRequest | null = null;
    setServiceRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        updatedReq = {
          ...r,
          assignedOfficerName: officerName,
          assignedOfficerId: officerId,
        };
        return updatedReq;
      })
    );
    if (updatedReq) syncUpdatedRequestToFirestore(updatedReq);
    addAuditLog('PENUGASAN_PETUGAS', 'ServiceRequest', requestId, `Ditugaskan kepada ${officerName}`);
  };

  const addIncomingLetter = (letter: Omit<IncomingLetter, 'id' | 'agendaNumber'>) => {
    const dateObj = new Date();
    const agendaNumber = `SM-${dateObj.getFullYear()}/${(dateObj.getMonth() + 1).toString().padStart(2, '0')}/${(incomingLetters.length + 14).toString().padStart(3, '0')}`;
    const newLetter: IncomingLetter = {
      ...letter,
      id: 'inc-' + Date.now(),
      agendaNumber,
    };
    setIncomingLetters((prev) => [newLetter, ...prev]);
    if (auth.currentUser) {
      const ownerUid = auth.currentUser.uid;
      runFirestoreWrite(() => saveIncomingLetterToFirestore(newLetter, ownerUid, true));
    }
    addAuditLog(
      'SURAT_MASUK',
      'IncomingLetter',
      newLetter.id,
      `Pencatatan surat masuk dari ${letter.originAgency} (${letter.referenceNumber})`
    );
  };

  const addOutgoingLetter = (data: {
    letterNumber?: string;
    recipient: string;
    subject: string;
    sendDate?: string;
    category: string;
    signedBy?: string;
  }): OutgoingLetter => {
    const dateObj = new Date();
    const currentYear = dateObj.getFullYear().toString();
    const currentMonth = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const monthsRoman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const currentMonthRoman = monthsRoman[dateObj.getMonth()];
    const seq = (outgoingLetters.length + 43).toString().padStart(3, '0');

    const agendaNumber = `SK-${currentYear}/${currentMonth}/${seq}`;
    const cleanNumber = data.letterNumber?.trim()
      ? data.letterNumber.trim().replace(/SMAN1-JKT/g, 'SMKN46-JKT').replace(/SMAN 1/gi, 'SMKN 46')
      : `005/${seq}/SMKN46-JKT/${currentMonthRoman}/${currentYear}`;

    const randToken = Math.random().toString(36).substring(2, 6).toUpperCase();
    const token = `VRF-${seq}-${randToken}-${currentYear}`;

    const newOutgoing: OutgoingLetter = {
      id: 'out-' + Date.now(),
      agendaNumber,
      letterNumber: cleanNumber,
      recipient: data.recipient,
      subject: data.subject,
      sendDate: data.sendDate || dateObj.toISOString().substring(0, 10),
      category: data.category || 'Kedinasan',
      signedBy: data.signedBy || schoolSettings.principalName,
      status: 'TERKIRIM',
      verificationToken: token,
    };

    setOutgoingLetters((prev) => [newOutgoing, ...prev]);
    if (auth.currentUser) {
      const ownerUid = auth.currentUser.uid;
      runFirestoreWrite(() => saveOutgoingLetterToFirestore(newOutgoing, ownerUid));
    }
    addAuditLog(
      'SURAT_KELUAR',
      'OutgoingLetter',
      newOutgoing.id,
      `Mencatat surat keluar resmi nomor ${cleanNumber} kepada ${data.recipient} dengan token QR ${token}`
    );

    notify(
      'Surat Keluar Resmi Tercatat',
      `Surat keluar nomor ${cleanNumber} telah dicatat pada Buku Agenda & Arsip Digital ber-QR Code.`,
      'DOCUMENT_ISSUED',
      ['PETUGAS_TU', 'KEPALA_SEKOLAH']
    );

    return newOutgoing;
  };

  const addDisposition = (disp: Omit<Disposition, 'id' | 'status' | 'createdAt'>) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newDisp: Disposition = {
      ...disp,
      id: 'disp-' + Date.now(),
      status: 'MENUNGGU',
      createdAt: timestamp,
    };
    setDispositions((prev) => [newDisp, ...prev]);

    let updatedIncoming: IncomingLetter | null = null;
    setIncomingLetters((prev) =>
      prev.map((inc) => {
        if (inc.id === disp.incomingLetterId) {
          updatedIncoming = { ...inc, status: 'SUDAH_DISPOSISI' };
          return updatedIncoming;
        }
        return inc;
      })
    );

    if (auth.currentUser) {
      const ownerUid = auth.currentUser.uid;
      runFirestoreWrite(() => saveDispositionToFirestore(newDisp, ownerUid, true));
      if (updatedIncoming) {
        const inc = updatedIncoming;
        runFirestoreWrite(() => saveIncomingLetterToFirestore(inc, ownerUid, false));
      }
    }

    addAuditLog('DISPOSISI_KEPSEK', 'Disposition', newDisp.id, `Disposisi diberikan kepada ${disp.targetOfficerName}`);
    notify(
      'Disposisi Baru dari Kepala Sekolah',
      `Instruksi: "${disp.principalInstructions.substring(0, 60)}..."`,
      'APPROVAL_REQUIRED',
      [disp.targetRole],
      undefined
    );
  };

  const updateDispositionStatus = (id: string, status: Disposition['status'], responseNotes?: string) => {
    let updatedDisp: Disposition | null = null;
    setDispositions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        updatedDisp = {
          ...d,
          status,
          responseNotes: responseNotes || d.responseNotes,
        };
        return updatedDisp;
      })
    );
    if (auth.currentUser && updatedDisp) {
      const ownerUid = auth.currentUser.uid;
      const disp = updatedDisp;
      runFirestoreWrite(() => saveDispositionToFirestore(disp, ownerUid, false));
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (auth.currentUser) {
      runFirestoreWrite(() => markNotificationReadInFirestore(id));
    }
  };

  const markAllNotificationsRead = () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (auth.currentUser) {
      unreadIds.forEach((id) => {
        runFirestoreWrite(() => markNotificationReadInFirestore(id));
      });
    }
  };

  const verifyDocumentByToken = (token: string): IssuedDocument | undefined => {
    const cleanToken = token.trim().toUpperCase();
    const foundDoc = issuedDocuments.find((d) => d.verificationToken.toUpperCase() === cleanToken);
    if (foundDoc) return foundDoc;

    const foundOut = outgoingLetters.find(
      (o) => o.verificationToken?.toUpperCase() === cleanToken || o.letterNumber.toUpperCase() === cleanToken
    );
    if (foundOut) {
      return {
        id: foundOut.id,
        requestId: foundOut.requestId || foundOut.id,
        ticketNumber: foundOut.agendaNumber,
        letterNumber: foundOut.letterNumber,
        templateCode: 'TPL-OUTGOING',
        documentTitle: foundOut.subject,
        recipientName: foundOut.recipient,
        recipientIdentifier: 'Instansi / Pihak Eksternal',
        issuedDate: `${foundOut.sendDate} 08:30:00`,
        issuedBy: `Tata Usaha ${schoolSettings.name}`,
        signatoryName: foundOut.signedBy || schoolSettings.principalName,
        signatoryNip: schoolSettings.principalNip,
        verificationToken: foundOut.verificationToken || cleanToken,
        integrityHash: 'sha256-smkn46-out-' + foundOut.id.replace('out-', '') + '9b2a7c46',
        fileSizeBytes: 248100,
        status: 'ACTIVE',
      };
    }

    return undefined;
  };

  const verifyDocumentByTokenAsync = async (token: string): Promise<IssuedDocument | undefined> => {
    const remote = await lookupPublicVerificationToken(token);
    if (remote) return remote;
    return verifyDocumentByToken(token);
  };

  const updateSchoolSettings = (newSettings: Partial<SchoolSettings>) => {
    const merged = { ...schoolSettings, ...newSettings };
    setSchoolSettings(merged);
    if (auth.currentUser) {
      runFirestoreWrite(() => saveSchoolSettingsToFirestore(merged));
    }
    addAuditLog('UPDATE_SETTINGS', 'SchoolSettings', 'main', 'Memperbarui profil dan pengaturan sekolah');
  };

  const updateLetterTemplate = (template: LetterTemplate) => {
    setLetterTemplates((prev) => prev.map((t) => (t.id === template.id ? template : t)));
    if (auth.currentUser) {
      runFirestoreWrite(() => saveLetterTemplateToFirestore(template));
    }
    addAuditLog('UPDATE_TEMPLATE', 'LetterTemplate', template.id, `Memperbarui template ${template.name}`);
  };

  const updateUserAccess = (userId: string, role: UserRole, activeStatus: boolean) => {
    setFirestoreUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role, activeStatus } : u))
    );
    setUsers((prev) => {
      const next = prev.map((u) => (u.id === userId ? { ...u, role, activeStatus } : u));
      saveToStorage('school_users', next);
      return next;
    });
    if (auth.currentUser && firestoreUsers.some((u) => u.id === userId)) {
      runFirestoreWrite(() => updateUserRoleInFirestore(userId, role, activeStatus));
    }
    addAuditLog('UPDATE_USER_ROLE', 'UserManagement', userId, `Mengubah peran menjadi ${role} (aktif: ${activeStatus})`);
  };

  const addExpedition = (data: Omit<ExpeditionLog, 'id' | 'receiptNumber'>): ExpeditionLog => {
    const dateObj = new Date();
    const currentYear = dateObj.getFullYear().toString();
    const currentMonth = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const seq = (expeditions.length + 20).toString().padStart(3, '0');
    const receiptNumber = `EXP-${currentYear}/${currentMonth}/${seq}`;

    const newExpedition: ExpeditionLog = {
      ...data,
      id: 'exp-' + Date.now(),
      receiptNumber,
    };

    setExpeditions((prev) => [newExpedition, ...prev]);
    if (auth.currentUser) {
      const ownerUid = auth.currentUser.uid;
      runFirestoreWrite(() => saveExpeditionToFirestore(newExpedition, ownerUid));
    }
    addAuditLog(
      'EKSPEDISI_PENYERAHAN',
      'ExpeditionLog',
      newExpedition.id,
      `Penyerahan naskah ${data.letterNumber} kepada ${data.recipientName} (Resi: ${receiptNumber})`
    );

    notify(
      'Tanda Terima Penyerahan Dokumen Dicatat',
      `Dokumen nomor ${data.letterNumber} resmi diserahkan kepada ${data.recipientName} (No. Resi: ${receiptNumber}).`,
      'DOCUMENT_ISSUED',
      ['PETUGAS_TU']
    );

    return newExpedition;
  };

  const resetToInitialData = () => {
    localStorage.clear();
    setUsers(INITIAL_USERS);
    setServiceRequests(INITIAL_SERVICE_REQUESTS);
    setServiceCatalog(INITIAL_SERVICE_CATALOG);
    setLetterTemplates(INITIAL_LETTER_TEMPLATES);
    setIssuedDocuments(INITIAL_ISSUED_DOCUMENTS);
    setIncomingLetters(INITIAL_INCOMING_LETTERS);
    setOutgoingLetters(INITIAL_OUTGOING_LETTERS);
    setDispositions(INITIAL_DISPOSITIONS);
    setExpeditions(INITIAL_EXPEDITIONS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSchoolSettings(INITIAL_SCHOOL_SETTINGS);
    setCurrentRole('ADMIN');
  };

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        isFirebaseAuth: Boolean(firebaseUser),
        loginAsRole,
        loginWithCredentials,
        loginWithGoogle,
        registerStudent,
        logout,
        currentRole,
        currentUser,
        switchRole,
        serviceRequests,
        serviceCatalog,
        letterTemplates,
        issuedDocuments,
        incomingLetters,
        outgoingLetters,
        dispositions,
        expeditions,
        notifications,
        auditLogs,
        schoolSettings,
        registeredUsers: firestoreUsers.length > 0 ? firestoreUsers : users,
        firestoreUsers,
        updateUserAccess,
        createServiceRequest,
        verifyRequestByTU,
        requestRevision,
        submitRevision,
        forwardToApproval,
        approveRequest,
        rejectRequest,
        issueOfficialLetter,
        assignOfficer,
        addIncomingLetter,
        addOutgoingLetter,
        addDisposition,
        updateDispositionStatus,
        addExpedition,
        markNotificationRead,
        markAllNotificationsRead,
        addAuditLog,
        verifyDocumentByToken,
        verifyDocumentByTokenAsync,
        updateSchoolSettings,
        updateLetterTemplate,
        resetToInitialData,
        selectedRequestId,
        setSelectedRequestId,
        activeNavTab,
        setActiveNavTab,
        openVerificationModal,
        setOpenVerificationModal,
        verificationModalToken,
        setVerificationModalToken,
        openVerificationWithToken,
        openDockerDocsModal,
        setOpenDockerDocsModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
