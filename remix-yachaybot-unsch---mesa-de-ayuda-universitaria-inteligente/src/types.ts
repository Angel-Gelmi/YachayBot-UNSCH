export type Role = 'STUDENT' | 'STAFF' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';

export interface User {
  id: string;
  name: string;
  email: string;
  universityCode: string;
  role: Role;
  status: UserStatus;
  avatarUrl?: string;
  lastLoginAt?: string;
  createdAt?: string;
  faculty?: string;
  school?: string;
  areaName?: string;
  position?: string;
}

export type UserItem = User;

export interface DashboardMetrics {
  ticketsTotal: number;
  ticketsPending: number;
  ticketsInReview: number;
  ticketsClosed: number;
  resolutionRate: number;
  avgResponseHours: number;
  documentsTotal: number;
  chunksTotal: number;
  usersTotal: number;
  feedbackStats: {
    helpful: number;
    notHelpful: number;
  };
}

export interface StudentProfile {
  id: string;
  userId: string;
  faculty: string;
  school: string;
  academicCycle: string;
  phone?: string;
  notificationPreferences?: {
    emailTickets: boolean;
    academicUpdates: boolean;
    documentUpdates: boolean;
  };
}

export interface StaffProfile {
  id: string;
  userId: string;
  areaId: string;
  position: string;
  phone?: string;
  areaName?: string;
}

export interface Area {
  id: string;
  name: string;
  description: string;
  contactEmail: string;
  phone: string;
  responsibleUserId?: string;
  responsibleName?: string;
  status: 'ACTIVE' | 'INACTIVE';
  targetResponseHours: number;
  ticketCount?: number;
  pendingTickets?: number;
  createdAt: string;
  updatedAt: string;
}

export type DocumentCategory =
  | 'REGULATION'
  | 'DIRECTIVE'
  | 'RESOLUTION'
  | 'PROCEDURE'
  | 'CALENDAR'
  | 'FORM'
  | 'MANUAL'
  | 'OTHER';

export type VersionStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type ProcessingStatus = 'PENDING' | 'PROCESSING' | 'PROCESSED' | 'ERROR';

export interface DocumentItem {
  id: string;
  title: string;
  code?: string;
  category: DocumentCategory;
  description: string;
  resolutionNumber?: string;
  effectiveDate?: string;
  activeVersion?: DocumentVersionItem;
  versionsCount?: number;
  totalChunks?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentVersionItem {
  id: string;
  documentId: string;
  version: string;
  versionNumber?: string;
  publicationDate: string;
  effectiveFrom: string;
  effectiveUntil?: string;
  status: VersionStatus;
  filePath: string;
  fileName: string;
  fileSize: number;
  chunkCount?: number;
  processingStatus: ProcessingStatus;
  processingError?: string;
  processedAt?: string;
  pageCount?: number;
  createdAt: string;
}

export interface DocumentChunkItem {
  id: string;
  chunkIndex: number;
  sectionTitle?: string;
  pageStart: number;
  pageEnd: number;
  content: string;
}

export interface Procedure {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  areaId: string;
  areaName?: string;
  areaEmail?: string;
  areaPhone?: string;
  modality: 'PRESENCIAL' | 'VIRTUAL' | 'MIXTA';
  estimatedTime: string;
  cost: string;
  status: 'ACTIVE' | 'INACTIVE';
  sourceDocumentVersionId?: string;
  sourceDocumentTitle?: string;
  sourceDocumentVersion?: string;
  requirements?: { id: string; text: string; position: number }[];
  steps?: { id: string; title: string; description: string; position: number }[];
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  status: 'ACTIVE' | 'INACTIVE';
  normativeRef?: string;
  sourceDocumentVersionId?: string;
  sourceDocumentTitle?: string;
  sourceDocumentVersion?: string;
}

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TicketStatus = 'PENDING' | 'ASSIGNED' | 'IN_REVIEW' | 'ANSWERED' | 'CLOSED';

export interface Ticket {
  id: string;
  code: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  studentCode?: string;
  studentFaculty?: string;
  studentSchool?: string;
  studentCycle?: string;
  areaId: string;
  areaName?: string;
  assignedToId?: string;
  assignedToName?: string;
  sourceConversationId?: string;
  category: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  targetResponseHours?: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  authorId: string;
  authorName?: string;
  authorRole?: Role;
  message: string;
  isInternal: boolean;
  createdAt: string;
}

export interface TicketEvent {
  id: string;
  ticketId: string;
  actorId: string;
  actorName?: string;
  type: string;
  fromStatus?: TicketStatus;
  toStatus?: TicketStatus;
  description: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  content?: string;
  targetUrl: string;
  link?: string;
  isRead?: boolean;
  readAt?: string;
  createdAt: string;
}

export interface ConversationItem {
  id: string;
  userId: string;
  title: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export type SupportLevel = 'HIGH' | 'MEDIUM' | 'INSUFFICIENT';

export interface AnswerCitation {
  id: string;
  messageId: string;
  documentVersionId: string;
  documentTitle: string;
  version: string;
  documentChunkId: string;
  pageStart: number;
  pageEnd: number;
  sectionTitle?: string;
  excerpt: string;
  position: number;
}

export interface ChatMessageItem {
  id: string;
  conversationId: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM' | 'STAFF';
  content: string;
  supportLevel?: SupportLevel;
  suggestCreateTicket?: boolean;
  followUpQuestions?: string[];
  citations?: AnswerCitation[];
  feedback?: {
    id: string;
    rating: 'HELPFUL' | 'NOT_HELPFUL';
    reason?: string;
    comment?: string;
  };
  createdAt: string;
}

export interface KnowledgeGap {
  id: string;
  normalizedQuestion: string;
  sampleQuestion: string;
  category: string;
  occurrences: number;
  lastAskedAt: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  resolvedByDocumentVersionId?: string;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  userId?: string;
  userName?: string;
  userRole?: Role;
  action: string;
  module: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  createdAt: string;
}

// Reception, preparation, review and publication are independent states.
export type ProvenanceStatus='PENDING'|'VERIFIED'|'REJECTED';
export type TransferStatus='WAITING'|'UPLOADING'|'RECEIVED'|'DUPLICATE'|'REJECTED'|'INTERRUPTED';
export type PreparationStatus='QUEUED'|'PROCESSING'|'NEEDS_REVIEW'|'INDEXING'|'READY'|'ERROR';
export type PublicationStatus='DRAFT'|'PUBLISHED'|'SUPERSEDED'|'WITHDRAWN';
export type SourceAnswerStatus='ANSWERED'|'PARTIAL'|'NO_EVIDENCE'|'TECHNICAL_ERROR';
export interface SourceClaim {id:string;text:string;supported:boolean;citationIds:string[]}
export interface SourceFailure {code:string;message:string;retryable:boolean;itemId?:string;page?:number}
export interface SourceProgress {id:string;status:PreparationStatus;pagesTotal:number;extracted:number;reviewed:number;ocrPending:number;error?:string|null}
export interface SourceVersion {id:string;documentId:string;title:string;version:string;sourceUrl:string|null;scope:string;effectiveFrom:string|null;effectiveUntil:string|null;revision:number;originalSaved:boolean;availableForChat:boolean;originalUrl:string;sha256:string;byteLength:number;pageCount:number;provenanceStatus:ProvenanceStatus;publicationStatus:PublicationStatus;generation:SourceProgress|null}
