export type UserRole = 
  | 'ADMIN' 
  | 'KEPALA_SEKOLAH' 
  | 'PETUGAS_TU' 
  | 'GURU' 
  | 'SISWA' 
  | 'ALUMNI';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  username?: string;
  password?: string;
  role: UserRole;
  avatarUrl?: string;
  nip?: string;
  nisn?: string;
  classOrGradYear?: string;
  phone?: string;
  activeStatus: boolean;
}

export type RequestStatus = 
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'NEEDS_REVISION'
  | 'VERIFIED'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'ISSUED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface StatusHistoryItem {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
  fromStatus?: RequestStatus;
  toStatus: RequestStatus;
  note?: string;
}

export interface Attachment {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  url: string;
  uploadTime: string;
  hash: string;
  requirementName?: string;
  verified?: boolean;
}

export interface ApprovalRecord {
  id: string;
  stepNumber: number;
  stepName: string;
  approverRole: UserRole;
  approverName?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes?: string;
  actionTime?: string;
}

export interface FormFieldDefinition {
  id: string;
  label: string;
  name: string;
  type: 'text' | 'textarea' | 'select' | 'date' | 'number';
  placeholder?: string;
  required: boolean;
  options?: string[]; // for select
  helpText?: string;
  defaultValue?: string;
}

export interface ServiceRequirement {
  id: string;
  name: string;
  description: string;
  mandatory: boolean;
  allowedExtensions: string[];
  maxSizeMb: number;
}

export interface ServiceCatalogItem {
  id: string;
  code: string;
  name: string;
  category: 'SISWA_AKTIF' | 'ALUMNI' | 'GURU_STAF' | 'PERSURATAN_UMUM';
  targetAudience: ('SISWA' | 'ALUMNI' | 'GURU' | 'ADMIN')[];
  description: string;
  slaDays: number;
  feeAmount: number; // 0 = gratis
  active: boolean;
  requiresTeacherVerification?: boolean;
  requiresPrincipalApproval?: boolean;
  formFields: FormFieldDefinition[];
  requirements: ServiceRequirement[];
  templateCode?: string;
}

export interface ServiceRequest {
  id: string; // UUID
  ticketNumber: string; // e.g. TKT-202610-0042
  serviceId: string;
  serviceName: string;
  serviceCategory: string;
  applicantId: string;
  applicantName: string;
  applicantRole: UserRole;
  applicantIdentifier: string; // NISN or NIP
  applicantClassOrYear: string;
  applicantPhone: string;
  applicantEmail: string;
  createdAt: string;
  updatedAt: string;
  status: RequestStatus;
  assignedOfficerName?: string;
  assignedOfficerId?: string;
  slaDueDate: string;
  formValues: Record<string, string>;
  attachments: Attachment[];
  statusHistory: StatusHistoryItem[];
  approvals: ApprovalRecord[];
  issuedDocumentId?: string;
  issuedLetterNumber?: string;
  verificationToken?: string;
  completedAt?: string;
  revisionNotes?: string;
  rejectionReason?: string;
  principalSignatureDataUrl?: string;
}

export interface LetterTemplate {
  id: string;
  code: string;
  name: string;
  category: string;
  classificationCode: string; // e.g. 421.3
  numberPattern: string; // e.g. {code}/{seq}/SMKN46-JKT/{month_roman}/{year}
  bodyTemplate: string;
  signatoryTitle: string; // e.g. Kepala SMKN 46 JAKARTA
  signatoryName: string;
  signatoryNip: string;
  active: boolean;
  version: number;
}

export interface IssuedDocument {
  id: string;
  requestId: string;
  ticketNumber: string;
  letterNumber: string;
  templateCode: string;
  documentTitle: string;
  recipientName: string;
  recipientIdentifier: string;
  issuedDate: string;
  issuedBy: string;
  signatoryName: string;
  signatoryNip: string;
  verificationToken: string;
  integrityHash: string;
  pdfDataUri?: string;
  fileSizeBytes: number;
  status: 'ACTIVE' | 'REVOKED';
  revocationReason?: string;
  principalSignatureDataUrl?: string;
}

export interface IncomingLetter {
  id: string;
  agendaNumber: string;
  referenceNumber: string; // Nomor surat asal
  originAgency: string; // Asal surat (Dinas, Kampus, dsb.)
  subject: string;
  receivedDate: string;
  letterDate: string;
  category: string;
  fileAttachmentName?: string;
  status: 'BELUM_DISPOSISI' | 'SUDAH_DISPOSISI' | 'DITINDAKLANJUTI' | 'ARSIP';
}

export interface OutgoingLetter {
  id: string;
  agendaNumber: string;
  letterNumber: string;
  recipient: string;
  subject: string;
  sendDate: string;
  category: string;
  signedBy: string;
  status: 'DRAFT' | 'DISETUJUI' | 'TERKIRIM' | 'ARSIP';
  requestId?: string;
  verificationToken?: string;
  qrCodeDataUrl?: string;
  archiveVerificationUrl?: string;
}

export interface Disposition {
  id: string;
  incomingLetterId: string;
  incomingLetterSubject: string;
  incomingLetterOrigin: string;
  principalInstructions: string;
  targetRole: UserRole;
  targetOfficerName: string;
  deadlineDate: string;
  status: 'MENUNGGU' | 'DIPROSES' | 'SELESAI';
  responseNotes?: string;
  createdAt: string;
}

export interface ExpeditionLog {
  id: string;
  receiptNumber: string; // e.g. EXP-2026/10/018
  letterNumber: string; // e.g. 421.3/084/SMKN46-JKT/X/2026
  documentTitle: string; // e.g. Surat Keterangan Siswa Aktif
  recipientName: string; // e.g. Ahmad Fadhil Pratama
  recipientType: 'SISWA' | 'ALUMNI' | 'GURU' | 'INSTANSI_LUAR' | 'ORANG_TUA';
  handoverDate: string; // e.g. 2026-10-10 14:45
  receivedBy: string; // Nama pengambil fisik (misal: "Siswa Ybs" atau "Ayah Kandung")
  officerName: string; // Petugas TU yang menyerahkan
  notes?: string;
  phone?: string;
  status: 'DISERAHKAN' | 'TERKIRIM_KURIR' | 'SELESAI_DIGITAL';
  verificationToken?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'STATUS_CHANGE' | 'APPROVAL_REQUIRED' | 'REVISION_REQUIRED' | 'DOCUMENT_ISSUED' | 'SLA_WARNING';
  requestId?: string;
  createdAt: string;
  read: boolean;
  targetRoles: UserRole[];
  targetUserId?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  ipAddress: string;
  details: string;
}

export interface SchoolSettings {
  name: string;
  npsn: string;
  address: string;
  provinceCity: string;
  phone: string;
  email: string;
  website: string;
  principalName: string;
  principalNip: string;
  academicYear: string;
  semester: string;
  officialStampText: string;
  operatingHours: string;
  autoNumberFormat: string;
}
