import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import {
  db,
  BOOTSTRAPPED_ADMIN_EMAILS,
  OperationType,
  handleFirestoreError,
  stripUndefined,
  clampString,
  formatFirestoreTimestamp,
} from '../firebase';
import {
  AuditLog,
  Disposition,
  ExpeditionLog,
  IncomingLetter,
  IssuedDocument,
  LetterTemplate,
  NotificationItem,
  OutgoingLetter,
  SchoolSettings,
  ServiceCatalogItem,
  ServiceRequest,
  UserProfile,
  UserRole,
} from '../types';
import {
  INITIAL_DISPOSITIONS,
  INITIAL_EXPEDITIONS,
  INITIAL_INCOMING_LETTERS,
  INITIAL_ISSUED_DOCUMENTS,
  INITIAL_LETTER_TEMPLATES,
  INITIAL_OUTGOING_LETTERS,
  INITIAL_SCHOOL_SETTINGS,
  INITIAL_SERVICE_CATALOG,
  INITIAL_SERVICE_REQUESTS,
} from '../data/mockData';

export function isBootstrappedAdminUser(user: FirebaseUser | null): boolean {
  return Boolean(
    user &&
      user.email &&
      user.emailVerified &&
      BOOTSTRAPPED_ADMIN_EMAILS.some(
        (adminEmail) => adminEmail.toLowerCase() === user.email!.toLowerCase()
      )
  );
}

export async function syncFirebaseUserProfile(
  firebaseUser: FirebaseUser
): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;
  const isAdminEmail = isBootstrappedAdminUser(firebaseUser);

  let existingRole: UserRole = isAdminEmail ? 'ADMIN' : 'SISWA';
  let existingClass = isAdminEmail ? 'Administrator Sistem' : 'X PPLG';
  let existingCreatedAt: unknown = null;

  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      if (data.role) existingRole = isAdminEmail ? 'ADMIN' : (data.role as UserRole);
      if (data.classOrGradYear) existingClass = String(data.classOrGradYear);
      existingCreatedAt = data.createdAt;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  const displayName = clampString(firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Pengguna', 120)!;

  try {
    const publicPayload = stripUndefined({
      id: uid,
      name: displayName,
      role: existingRole,
      classOrGradYear: clampString(existingClass, 80),
      activeStatus: true,
      createdAt: existingCreatedAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'users', uid), publicPayload, { merge: !existingCreatedAt });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  try {
    const privatePayload = stripUndefined({
      userId: uid,
      email: clampString(firebaseUser.email || `${uid}@schoolserve.local`, 160)!,
      phone: clampString(firebaseUser.phoneNumber || '-', 40),
      username: clampString(firebaseUser.email?.split('@')[0] || uid, 64),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'users', uid, 'private', 'info'), privatePayload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, privatePath);
  }

  return {
    id: uid,
    name: displayName,
    email: firebaseUser.email || '',
    username: firebaseUser.email?.split('@')[0] || uid,
    role: existingRole,
    avatarUrl: firebaseUser.photoURL || undefined,
    classOrGradYear: existingClass,
    phone: firebaseUser.phoneNumber || '-',
    activeStatus: true,
  };
}

export async function updateUserRoleInFirestore(
  userId: string,
  role: UserRole,
  activeStatus: boolean
): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      role,
      activeStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function seedInitialFirestoreDataIfEmpty(firebaseUser: FirebaseUser): Promise<void> {
  if (!isBootstrappedAdminUser(firebaseUser)) return;
  const uid = firebaseUser.uid;

  try {
    const settingsSnap = await getDoc(doc(db, 'school_settings', 'main'));
    if (settingsSnap.exists()) return;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'school_settings/main');
  }

  await saveSchoolSettingsToFirestore(INITIAL_SCHOOL_SETTINGS);

  for (const item of INITIAL_SERVICE_CATALOG) {
    await saveServiceCatalogItemToFirestore(item);
  }

  for (const tpl of INITIAL_LETTER_TEMPLATES) {
    await saveLetterTemplateToFirestore(tpl);
  }

  for (const req of INITIAL_SERVICE_REQUESTS) {
    await saveServiceRequestToFirestore(req, uid, true);
  }

  for (const docItem of INITIAL_ISSUED_DOCUMENTS) {
    await saveIssuedDocumentToFirestore(docItem, uid);
  }

  for (const inc of INITIAL_INCOMING_LETTERS) {
    await saveIncomingLetterToFirestore(inc, uid);
  }

  for (const out of INITIAL_OUTGOING_LETTERS) {
    await saveOutgoingLetterToFirestore(out, uid);
  }

  for (const disp of INITIAL_DISPOSITIONS) {
    await saveDispositionToFirestore(disp, uid);
  }

  for (const exp of INITIAL_EXPEDITIONS) {
    await saveExpeditionToFirestore(exp, uid);
  }
}

export async function saveSchoolSettingsToFirestore(settings: SchoolSettings): Promise<void> {
  const path = 'school_settings/main';
  try {
    await setDoc(
      doc(db, 'school_settings', 'main'),
      stripUndefined({
        name: clampString(settings.name, 160),
        npsn: clampString(settings.npsn, 20),
        address: clampString(settings.address, 250),
        provinceCity: clampString(settings.provinceCity, 120),
        phone: clampString(settings.phone, 40),
        email: clampString(settings.email, 120),
        website: clampString(settings.website, 160),
        principalName: clampString(settings.principalName, 120),
        principalNip: clampString(settings.principalNip, 40),
        academicYear: clampString(settings.academicYear, 20),
        semester: clampString(settings.semester, 20),
        officialStampText: clampString(settings.officialStampText, 200),
        operatingHours: clampString(settings.operatingHours, 120),
        autoNumberFormat: clampString(settings.autoNumberFormat, 120),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveServiceCatalogItemToFirestore(item: ServiceCatalogItem): Promise<void> {
  const path = `service_catalog/${item.id}`;
  try {
    await setDoc(
      doc(db, 'service_catalog', item.id),
      stripUndefined({
        id: item.id,
        code: clampString(item.code, 64),
        name: clampString(item.name, 160),
        category: item.category,
        targetAudience: item.targetAudience,
        description: clampString(item.description, 800),
        slaDays: item.slaDays,
        feeAmount: item.feeAmount,
        active: item.active,
        requiresTeacherVerification: item.requiresTeacherVerification,
        requiresPrincipalApproval: item.requiresPrincipalApproval,
        formFields: item.formFields,
        requirements: item.requirements,
        templateCode: clampString(item.templateCode, 64),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveLetterTemplateToFirestore(tpl: LetterTemplate): Promise<void> {
  const path = `letter_templates/${tpl.id}`;
  try {
    await setDoc(
      doc(db, 'letter_templates', tpl.id),
      stripUndefined({
        id: tpl.id,
        code: clampString(tpl.code, 64),
        name: clampString(tpl.name, 160),
        category: clampString(tpl.category, 80),
        classificationCode: clampString(tpl.classificationCode, 32),
        numberPattern: clampString(tpl.numberPattern, 120),
        bodyTemplate: clampString(tpl.bodyTemplate, 8000),
        signatoryTitle: clampString(tpl.signatoryTitle, 120),
        signatoryName: clampString(tpl.signatoryName, 120),
        signatoryNip: clampString(tpl.signatoryNip, 40),
        active: tpl.active,
        version: tpl.version,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveServiceRequestToFirestore(
  req: ServiceRequest,
  applicantUid: string,
  isCreate: boolean
): Promise<void> {
  const path = `service_requests/${req.id}`;
  try {
    const payload = stripUndefined({
      id: req.id,
      ticketNumber: clampString(req.ticketNumber, 40),
      serviceId: req.serviceId,
      serviceName: clampString(req.serviceName, 160),
      serviceCategory: clampString(req.serviceCategory, 64),
      applicantUid,
      applicantId: clampString(req.applicantId || applicantUid, 128),
      applicantName: clampString(req.applicantName, 120),
      applicantRole: req.applicantRole,
      applicantIdentifier: clampString(req.applicantIdentifier || '-', 40),
      applicantClassOrYear: clampString(req.applicantClassOrYear || '-', 80),
      applicantPhone: clampString(req.applicantPhone || '-', 40),
      applicantEmail: clampString(req.applicantEmail || '-', 160),
      status: req.status,
      assignedOfficerName: clampString(req.assignedOfficerName, 120),
      assignedOfficerId: clampString(req.assignedOfficerId, 128),
      slaDueDate: clampString(req.slaDueDate, 40),
      formValues: req.formValues || {},
      attachments: (req.attachments || []).slice(0, 20),
      statusHistory: (req.statusHistory || []).slice(0, 50),
      approvals: (req.approvals || []).slice(0, 10),
      issuedDocumentId: clampString(req.issuedDocumentId, 128),
      issuedLetterNumber: clampString(req.issuedLetterNumber, 120),
      verificationToken: clampString(req.verificationToken, 64),
      completedAt: clampString(req.completedAt, 40),
      revisionNotes: clampString(req.revisionNotes, 600),
      rejectionReason: clampString(req.rejectionReason, 600),
      principalSignatureDataUrl: clampString(req.principalSignatureDataUrl, 200000),
      updatedAt: serverTimestamp(),
      ...(isCreate ? { createdAt: serverTimestamp() } : {}),
    });

    if (isCreate) {
      await setDoc(doc(db, 'service_requests', req.id), payload);
    } else {
      await updateDoc(doc(db, 'service_requests', req.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveIssuedDocumentToFirestore(
  item: IssuedDocument,
  applicantUid: string
): Promise<void> {
  const path = `issued_documents/${item.id}`;
  try {
    await setDoc(
      doc(db, 'issued_documents', item.id),
      stripUndefined({
        id: item.id,
        requestId: item.requestId,
        applicantUid,
        ticketNumber: clampString(item.ticketNumber, 40),
        letterNumber: clampString(item.letterNumber, 120),
        templateCode: clampString(item.templateCode, 64),
        documentTitle: clampString(item.documentTitle, 160),
        recipientName: clampString(item.recipientName, 120),
        recipientIdentifier: clampString(item.recipientIdentifier || '-', 64),
        issuedDate: clampString(item.issuedDate, 40),
        issuedBy: clampString(item.issuedBy, 120),
        signatoryName: clampString(item.signatoryName, 120),
        signatoryNip: clampString(item.signatoryNip, 40),
        verificationToken: clampString(item.verificationToken, 64),
        integrityHash: clampString(item.integrityHash, 128),
        fileSizeBytes: item.fileSizeBytes || 0,
        status: item.status,
        revocationReason: clampString(item.revocationReason, 400),
        principalSignatureDataUrl: clampString(item.principalSignatureDataUrl, 200000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    if (item.verificationToken) {
      await setDoc(
        doc(db, 'verification_public', item.verificationToken),
        stripUndefined({
          token: clampString(item.verificationToken, 64),
          letterNumber: clampString(item.letterNumber, 120),
          documentTitle: clampString(item.documentTitle, 160),
          recipientName: clampString(item.recipientName, 120),
          issuedDate: clampString(item.issuedDate, 40),
          signatoryName: clampString(item.signatoryName, 120),
          integrityHash: clampString(item.integrityHash, 128),
          status: item.status,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveIncomingLetterToFirestore(
  letter: IncomingLetter,
  ownerUid: string,
  isCreate = true
): Promise<void> {
  const path = `incoming_letters/${letter.id}`;
  try {
    const payload = stripUndefined({
      id: letter.id,
      ownerUid,
      agendaNumber: clampString(letter.agendaNumber, 64),
      referenceNumber: clampString(letter.referenceNumber, 120),
      originAgency: clampString(letter.originAgency, 160),
      subject: clampString(letter.subject, 240),
      receivedDate: clampString(letter.receivedDate, 40),
      letterDate: clampString(letter.letterDate, 40),
      category: clampString(letter.category, 80),
      fileAttachmentName: clampString(letter.fileAttachmentName, 160),
      status: letter.status,
      updatedAt: serverTimestamp(),
      ...(isCreate ? { createdAt: serverTimestamp() } : {}),
    });
    if (isCreate) {
      await setDoc(doc(db, 'incoming_letters', letter.id), payload);
    } else {
      await updateDoc(doc(db, 'incoming_letters', letter.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveOutgoingLetterToFirestore(
  letter: OutgoingLetter,
  ownerUid: string
): Promise<void> {
  const path = `outgoing_letters/${letter.id}`;
  try {
    await setDoc(
      doc(db, 'outgoing_letters', letter.id),
      stripUndefined({
        id: letter.id,
        ownerUid,
        agendaNumber: clampString(letter.agendaNumber, 64),
        letterNumber: clampString(letter.letterNumber, 120),
        recipient: clampString(letter.recipient, 160),
        subject: clampString(letter.subject, 240),
        sendDate: clampString(letter.sendDate, 40),
        category: clampString(letter.category, 80),
        signedBy: clampString(letter.signedBy, 120),
        status: letter.status,
        requestId: clampString(letter.requestId, 128),
        verificationToken: clampString(letter.verificationToken, 64),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    if (letter.verificationToken) {
      await setDoc(
        doc(db, 'verification_public', letter.verificationToken),
        stripUndefined({
          token: clampString(letter.verificationToken, 64),
          letterNumber: clampString(letter.letterNumber, 120),
          documentTitle: clampString(letter.subject, 160),
          recipientName: clampString(letter.recipient, 120),
          issuedDate: clampString(letter.sendDate, 40),
          signatoryName: clampString(letter.signedBy, 120),
          integrityHash: `sha256-smkn46-out-${letter.id}`,
          status: 'ACTIVE',
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveDispositionToFirestore(
  disp: Disposition,
  ownerUid: string,
  isCreate = true
): Promise<void> {
  const path = `dispositions/${disp.id}`;
  try {
    const payload = stripUndefined({
      id: disp.id,
      ownerUid,
      incomingLetterId: disp.incomingLetterId,
      incomingLetterSubject: clampString(disp.incomingLetterSubject, 240),
      incomingLetterOrigin: clampString(disp.incomingLetterOrigin, 160),
      principalInstructions: clampString(disp.principalInstructions, 800),
      targetRole: disp.targetRole,
      targetOfficerName: clampString(disp.targetOfficerName, 120),
      deadlineDate: clampString(disp.deadlineDate, 40),
      status: disp.status,
      responseNotes: clampString(disp.responseNotes, 600),
      updatedAt: serverTimestamp(),
      ...(isCreate ? { createdAt: serverTimestamp() } : {}),
    });
    if (isCreate) {
      await setDoc(doc(db, 'dispositions', disp.id), payload);
    } else {
      await updateDoc(doc(db, 'dispositions', disp.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveExpeditionToFirestore(
  exp: ExpeditionLog,
  ownerUid: string
): Promise<void> {
  const path = `expeditions/${exp.id}`;
  try {
    await setDoc(
      doc(db, 'expeditions', exp.id),
      stripUndefined({
        id: exp.id,
        ownerUid,
        receiptNumber: clampString(exp.receiptNumber, 64),
        letterNumber: clampString(exp.letterNumber, 120),
        documentTitle: clampString(exp.documentTitle, 160),
        recipientName: clampString(exp.recipientName, 120),
        recipientType: exp.recipientType,
        handoverDate: clampString(exp.handoverDate, 40),
        receivedBy: clampString(exp.receivedBy, 120),
        officerName: clampString(exp.officerName, 120),
        notes: clampString(exp.notes, 500),
        phone: clampString(exp.phone, 40),
        status: exp.status,
        verificationToken: clampString(exp.verificationToken, 64),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveNotificationToFirestore(
  notif: NotificationItem,
  targetUid: string
): Promise<void> {
  const path = `notifications/${notif.id}`;
  try {
    await setDoc(
      doc(db, 'notifications', notif.id),
      stripUndefined({
        id: notif.id,
        targetUid,
        title: clampString(notif.title, 160),
        message: clampString(notif.message, 500),
        type: notif.type,
        requestId: clampString(notif.requestId, 128),
        read: notif.read,
        targetRoles: notif.targetRoles.slice(0, 6),
        targetUserId: clampString(notif.targetUserId, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function markNotificationReadInFirestore(id: string): Promise<void> {
  const path = `notifications/${id}`;
  try {
    await updateDoc(doc(db, 'notifications', id), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveAuditLogToFirestore(log: AuditLog, actorUid: string): Promise<void> {
  const path = `audit_logs/${log.id}`;
  try {
    await setDoc(
      doc(db, 'audit_logs', log.id),
      stripUndefined({
        id: log.id,
        actorUid,
        actorId: clampString(log.actorId, 128),
        actorName: clampString(log.actorName, 120),
        actorRole: log.actorRole,
        action: clampString(log.action, 80),
        entityType: clampString(log.entityType, 80),
        entityId: clampString(log.entityId, 128),
        ipAddress: clampString(log.ipAddress, 64),
        details: clampString(log.details, 500),
        createdAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function lookupPublicVerificationToken(
  token: string
): Promise<IssuedDocument | undefined> {
  const cleanToken = token.trim().toUpperCase();
  if (!cleanToken || !/^[a-zA-Z0-9_-]+$/.test(cleanToken)) return undefined;
  const path = `verification_public/${cleanToken}`;
  try {
    const snap = await getDoc(doc(db, 'verification_public', cleanToken));
    if (!snap.exists()) return undefined;
    const data = snap.data();
    return {
      id: cleanToken,
      requestId: cleanToken,
      ticketNumber: '-',
      letterNumber: String(data.letterNumber || ''),
      templateCode: 'TPL-VERIFIED',
      documentTitle: String(data.documentTitle || ''),
      recipientName: String(data.recipientName || ''),
      recipientIdentifier: '-',
      issuedDate: String(data.issuedDate || ''),
      issuedBy: 'SMK Negeri 46 Jakarta',
      signatoryName: String(data.signatoryName || ''),
      signatoryNip: '-',
      verificationToken: String(data.token || cleanToken),
      integrityHash: String(data.integrityHash || ''),
      fileSizeBytes: 248000,
      status: data.status === 'REVOKED' ? 'REVOKED' : 'ACTIVE',
    };
  } catch {
    return undefined;
  }
}

export async function loadPublicCatalogOnce(): Promise<ServiceCatalogItem[]> {
  const path = 'service_catalog';
  try {
    const q = query(collection(db, 'service_catalog'), where('active', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ServiceCatalogItem);
  } catch {
    return [];
  }
}

export function subscribePublicSchoolData(handlers: {
  onSchoolSettings: (s: SchoolSettings) => void;
  onServiceCatalog: (items: ServiceCatalogItem[]) => void;
}): Unsubscribe[] {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'school_settings', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          handlers.onSchoolSettings({
            name: String(data.name || INITIAL_SCHOOL_SETTINGS.name),
            npsn: String(data.npsn || INITIAL_SCHOOL_SETTINGS.npsn),
            address: String(data.address || INITIAL_SCHOOL_SETTINGS.address),
            provinceCity: String(data.provinceCity || INITIAL_SCHOOL_SETTINGS.provinceCity),
            phone: String(data.phone || INITIAL_SCHOOL_SETTINGS.phone),
            email: String(data.email || INITIAL_SCHOOL_SETTINGS.email),
            website: String(data.website || INITIAL_SCHOOL_SETTINGS.website),
            principalName: String(data.principalName || INITIAL_SCHOOL_SETTINGS.principalName),
            principalNip: String(data.principalNip || INITIAL_SCHOOL_SETTINGS.principalNip),
            academicYear: String(data.academicYear || INITIAL_SCHOOL_SETTINGS.academicYear),
            semester: String(data.semester || INITIAL_SCHOOL_SETTINGS.semester),
            officialStampText: String(data.officialStampText || INITIAL_SCHOOL_SETTINGS.officialStampText),
            operatingHours: String(data.operatingHours || INITIAL_SCHOOL_SETTINGS.operatingHours),
            autoNumberFormat: String(data.autoNumberFormat || INITIAL_SCHOOL_SETTINGS.autoNumberFormat),
          });
        }
      },
      (err) => {
        console.warn('Public school_settings listener warning:', err);
      }
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'service_catalog'), where('active', '==', true)),
      (snap) => {
        if (!snap.empty) {
          handlers.onServiceCatalog(snap.docs.map((d) => d.data() as ServiceCatalogItem));
        }
      },
      (err) => {
        console.warn('Public service_catalog listener warning:', err);
      }
    )
  );

  return unsubs;
}

export function subscribeAuthenticatedCollections(
  firebaseUser: FirebaseUser,
  handlers: {
    onUsers?: (items: UserProfile[]) => void;
    onTemplates: (items: LetterTemplate[]) => void;
    onRequests: (items: ServiceRequest[]) => void;
    onIssuedDocs: (items: IssuedDocument[]) => void;
    onIncoming: (items: IncomingLetter[]) => void;
    onOutgoing: (items: OutgoingLetter[]) => void;
    onDispositions: (items: Disposition[]) => void;
    onExpeditions: (items: ExpeditionLog[]) => void;
    onNotifications: (items: NotificationItem[]) => void;
    onAuditLogs: (items: AuditLog[]) => void;
  }
): Unsubscribe[] {
  const unsubs: Unsubscribe[] = [];
  const uid = firebaseUser.uid;
  const isAdminUser = isBootstrappedAdminUser(firebaseUser);

  const tplQuery = isAdminUser
    ? collection(db, 'letter_templates')
    : query(collection(db, 'letter_templates'), where('active', '==', true));
  unsubs.push(
    onSnapshot(
      tplQuery,
      (snap) => {
        if (!snap.empty) {
          handlers.onTemplates(snap.docs.map((d) => d.data() as LetterTemplate));
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'letter_templates')
    )
  );

  const reqQuery = isAdminUser
    ? collection(db, 'service_requests')
    : query(collection(db, 'service_requests'), where('applicantUid', '==', uid));
  unsubs.push(
    onSnapshot(
      reqQuery,
      (snap) => {
        if (!snap.empty || !isAdminUser) {
          const items = snap.docs.map((d) => {
            const data = d.data();
            return {
              ...(data as ServiceRequest),
              createdAt: formatFirestoreTimestamp(data.createdAt),
              updatedAt: formatFirestoreTimestamp(data.updatedAt),
            };
          });
          items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          handlers.onRequests(items);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'service_requests')
    )
  );

  const docQuery = isAdminUser
    ? collection(db, 'issued_documents')
    : query(collection(db, 'issued_documents'), where('applicantUid', '==', uid));
  unsubs.push(
    onSnapshot(
      docQuery,
      (snap) => {
        if (!snap.empty || !isAdminUser) {
          handlers.onIssuedDocs(snap.docs.map((d) => d.data() as IssuedDocument));
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'issued_documents')
    )
  );

  const notifQuery = isAdminUser
    ? collection(db, 'notifications')
    : query(collection(db, 'notifications'), where('targetUid', '==', uid));
  unsubs.push(
    onSnapshot(
      notifQuery,
      (snap) => {
        if (!snap.empty || !isAdminUser) {
          const items = snap.docs.map((d) => {
            const data = d.data();
            return {
              ...(data as NotificationItem),
              createdAt: formatFirestoreTimestamp(data.createdAt),
            };
          });
          items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          handlers.onNotifications(items);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    )
  );

  const auditQuery = isAdminUser
    ? collection(db, 'audit_logs')
    : query(collection(db, 'audit_logs'), where('actorUid', '==', uid));
  unsubs.push(
    onSnapshot(
      auditQuery,
      (snap) => {
        if (!snap.empty || !isAdminUser) {
          const items = snap.docs.map((d) => {
            const data = d.data();
            return {
              ...(data as AuditLog),
              timestamp: formatFirestoreTimestamp(data.createdAt),
            };
          });
          items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
          handlers.onAuditLogs(items);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'audit_logs')
    )
  );

  if (isAdminUser) {
    unsubs.push(
      onSnapshot(
        collection(db, 'incoming_letters'),
        (snap) => {
          if (!snap.empty) {
            handlers.onIncoming(snap.docs.map((d) => d.data() as IncomingLetter));
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'incoming_letters')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'outgoing_letters'),
        (snap) => {
          if (!snap.empty) {
            handlers.onOutgoing(snap.docs.map((d) => d.data() as OutgoingLetter));
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'outgoing_letters')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'dispositions'),
        (snap) => {
          if (!snap.empty) {
            const items = snap.docs.map((d) => {
              const data = d.data();
              return {
                ...(data as Disposition),
                createdAt: formatFirestoreTimestamp(data.createdAt),
              };
            });
            handlers.onDispositions(items);
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'dispositions')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'expeditions'),
        (snap) => {
          if (!snap.empty) {
            handlers.onExpeditions(snap.docs.map((d) => d.data() as ExpeditionLog));
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'expeditions')
      )
    );

    if (handlers.onUsers) {
      const onUsers = handlers.onUsers;
      unsubs.push(
        onSnapshot(
          collection(db, 'users'),
          async (snap) => {
            const loaded = await Promise.all(
              snap.docs.map(async (userDoc) => {
                const pub = userDoc.data();
                let priv: Record<string, unknown> = {};
                try {
                  const privSnap = await getDoc(doc(db, 'users', userDoc.id, 'private', 'info'));
                  if (privSnap.exists()) {
                    priv = privSnap.data();
                  }
                } catch {
                  // Ignore if private info missing
                }
                return {
                  id: String(pub.id || userDoc.id),
                  name: String(pub.name || 'Pengguna'),
                  email: String(priv.email || '-'),
                  username: priv.username ? String(priv.username) : undefined,
                  nisn: priv.nisn ? String(priv.nisn) : undefined,
                  nip: priv.nip ? String(priv.nip) : undefined,
                  phone: priv.phone ? String(priv.phone) : undefined,
                  role: (pub.role as UserRole) || 'SISWA',
                  classOrGradYear: pub.classOrGradYear ? String(pub.classOrGradYear) : undefined,
                  activeStatus: pub.activeStatus !== false,
                } as UserProfile;
              })
            );
            onUsers(loaded);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'users')
        )
      );
    }
  }

  return unsubs;
}
