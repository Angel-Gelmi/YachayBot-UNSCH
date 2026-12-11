export type Role = 'STUDENT' | 'STAFF' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';

export interface User {
  id: string;
  name: string;
  email: string;
  universityCode: string;
  passwordHash: string;
  role: Role;
  status: UserStatus;
  avatarUrl?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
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
}

export interface Area {
  id: string;
  name: string;
  description: string;
  contactEmail: string;
  phone: string;
  responsibleUserId?: string;
  status: 'ACTIVE' | 'INACTIVE';
  targetResponseHours: number;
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

export interface Document {
  id: string;
  title: string;
  category: DocumentCategory;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  version: string;
  publicationDate: string;
  effectiveFrom: string;
  effectiveUntil?: string;
  status: VersionStatus;
  filePath: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  processingStatus: ProcessingStatus;
  processingError?: string;
  processedAt?: string;
  uploadedById: string;
  pageCount?: number;
  createdAt: string;
}

export interface DocumentChunk {
  id: string;
  documentVersionId: string;
  documentTitle: string;
  documentCategory: DocumentCategory;
  chunkIndex: number;
  content: string;
  pageStart: number;
  pageEnd: number;
  sectionTitle: string;
  tokenCount: number;
  embedding?: number[];
  createdAt: string;
}

export interface Procedure {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  areaId: string;
  modality: 'PRESENCIAL' | 'VIRTUAL' | 'MIXTA';
  estimatedTime: string;
  cost: string;
  status: 'ACTIVE' | 'INACTIVE';
  sourceDocumentVersionId?: string;
  demoContent?: string;
  createdAt: string;
  updatedAt: string;
  requirements?: ProcedureRequirement[];
  steps?: ProcedureStep[];
}

export interface ProcedureRequirement {
  id: string;
  procedureId: string;
  text: string;
  position: number;
}

export interface ProcedureStep {
  id: string;
  procedureId: string;
  title: string;
  description: string;
  position: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  status: 'ACTIVE' | 'INACTIVE';
  sourceDocumentVersionId?: string;
  createdById?: string;
  createdAt: string;
  updatedAt: string;
}

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TicketStatus = 'PENDING' | 'ASSIGNED' | 'IN_REVIEW' | 'ANSWERED' | 'CLOSED';

export interface Ticket {
  id: string;
  code: string;
  studentId: string;
  areaId: string;
  assignedToId?: string;
  sourceConversationId?: string;
  category: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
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

export interface Attachment {
  id: string;
  fileName: string;
  storedName: string;
  mimeType: string;
  size: number;
  path: string;
  uploadedById: string;
  ticketId?: string;
  ticketMessageId?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'TICKET_UPDATE' | 'TICKET_ANSWER' | 'DOC_UPDATE' | 'PROCEDURE_UPDATE' | 'SYSTEM';
  title: string;
  message: string;
  targetUrl: string;
  readAt?: string;
  createdAt: string;
}

export interface AuditLog {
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
  updatedAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export type MessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM' | 'STAFF';
export type SupportLevel = 'HIGH' | 'MEDIUM' | 'INSUFFICIENT';

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  supportLevel?: SupportLevel;
  suggestCreateTicket?: boolean;
  followUpQuestions?: string[];
  citations?: AnswerCitation[];
  feedback?: AnswerFeedback;
  createdAt: string;
}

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

export type FeedbackRating = 'HELPFUL' | 'NOT_HELPFUL';
export type FeedbackReason =
  | 'INCOMPLETE'
  | 'OUTDATED'
  | 'NOT_RELEVANT'
  | 'WRONG_SOURCE'
  | 'HARD_TO_UNDERSTAND'
  | 'OTHER';

export interface AnswerFeedback {
  id: string;
  messageId: string;
  userId: string;
  rating: FeedbackRating;
  reason?: FeedbackReason;
  comment?: string;
  createdAt: string;
}
