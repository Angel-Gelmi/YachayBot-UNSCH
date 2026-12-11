import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'El código o correo electrónico es requerido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(1, 'El código o correo electrónico es requerido'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'El token o código es requerido'),
  newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres'),
});

export const createTicketSchema = z.object({
  subject: z.string().trim().min(3, 'El asunto debe tener al menos 3 caracteres'),
  description: z.string().trim().min(5, 'La descripción debe tener al menos 5 caracteres'),
  areaId: z.string().optional(),
  category: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  sourceConversationId: z.string().optional(),
});

export const updateTicketStatusSchema = z.object({
  status: z.enum(['PENDING', 'ASSIGNED', 'IN_REVIEW', 'ANSWERED', 'CLOSED', 'OPEN', 'IN_PROGRESS', 'RESOLVED']),
  comment: z.string().optional(),
});

export const addTicketMessageSchema = z.object({
  message: z.string().trim().min(1, 'El mensaje no puede estar vacío'),
  isInternal: z.boolean().optional(),
});

export const chatQuerySchema = z.object({
  prompt: z.string().trim().min(1, 'La consulta no puede estar vacía'),
  category: z.string().optional(),
  conversationId: z.string().optional(),
});

export const createDocumentSchema = z.object({
  title: z.string().trim().min(3, 'El título del documento es requerido'),
  category: z.enum(['REGULATION', 'DIRECTIVE', 'RESOLUTION', 'PROCEDURE', 'CALENDAR', 'FORM', 'MANUAL', 'OTHER']),
  description: z.string().optional(),
});

export const updateVersionStatusSchema = z.object({
  status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED']),
});

export const createAreaSchema = z.object({
  name: z.string().trim().min(2, 'El nombre del área es requerido'),
  description: z.string().optional(),
  contactEmail: z.string().email('Debe ingresar un correo válido'),
  phone: z.string().optional(),
  targetResponseHours: z.union([z.number(), z.string()]).optional(),
  responsibleUserId: z.string().optional(),
});

export const createProcedureSchema = z.object({
  name: z.string().trim().min(3, 'El nombre del trámite es requerido'),
  slug: z.string().trim().min(2, 'El slug identificador es requerido'),
  description: z.string().optional(),
  category: z.string().optional(),
  areaId: z.string().min(1, 'El área responsable es requerida'),
  modality: z.string().optional(),
  estimatedTime: z.string().optional(),
  cost: z.string().optional(),
  status: z.string().optional(),
});

export const createFaqSchema = z.object({
  question: z.string().trim().min(5, 'La pregunta es requerida'),
  answer: z.string().trim().min(5, 'La respuesta es requerida'),
  category: z.string().optional(),
});

export const provenanceStatusSchema=z.enum(['PENDING','VERIFIED','REJECTED']);
export const scopeSchema=z.enum(['BACHILLER','TITULO_PROFESIONAL','TUPA_2026','ESTATUTO','PRESENCIAL_2026_II']);
export const publicationRequestSchema=z.object({generationId:z.string().min(1),expectedRevision:z.number().int().nonnegative(),idempotencyKey:z.string().min(8).max(200)}).strict();
export const queryWithSourcesSchema=z.object({conversationId:z.string().min(1),requestId:z.string().min(8).max(200),prompt:z.string().trim().min(1).max(4000),scope:scopeSchema.optional()}).strict();
export const pageReviewSchema=z.object({generationId:z.string().min(1),expectedRevision:z.number().int().nonnegative(),decision:z.enum(['APPROVE','NON_SUBSTANTIVE','REJECT']),reviewedText:z.string().max(200000).optional(),reason:z.string().max(4000).optional()}).strict();
export const uploadMetadataSchema=z.object({clientItemId:z.string().max(100).optional(),fileName:z.string().min(1).max(255),byteLength:z.number().int().nonnegative().optional(),title:z.string().min(1).max(500),action:z.enum(['NEW_DOCUMENT','NEW_VERSION']).optional(),documentId:z.string().optional(),category:z.enum(['REGULATION','FORM','CALENDAR','GUIDE','OTHER']).optional(),issuer:z.string().max(500).optional(),versionLabel:z.string().max(200).optional(),sourceUrl:z.string().max(2000).optional(),scope:z.string().max(100).optional(),effectiveFrom:z.string().optional(),effectiveUntil:z.string().optional(),validityBasis:z.string().max(4000).optional(),stableKey:z.string().max(200).optional()}).strict();
