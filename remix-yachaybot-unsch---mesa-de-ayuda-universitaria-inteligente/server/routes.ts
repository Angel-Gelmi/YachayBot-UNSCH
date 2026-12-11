import {assistanceRouter} from './assistance/routes.js';
import {queryOnlyRouter} from './query-only.js';
import { documentRouter } from './documents/routes.js';
import { chatRouter } from './rag/routes.js';
import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { prisma } from './db/prisma.js';
import { dbService } from './db/service.js';
import {
  AuthenticatedRequest,
  canAccessCase,
  safePublicValue,
  createSession,
  destroySession,
  requireAuth,
  requireRole,
} from './auth/middleware.js';
import {
  answerQueryWithRag,
  processDocumentVersionText,
  searchDocumentChunks,
} from './rag/engine.js';
import { processAndIngestPdf, validatePdfBuffer } from './rag/pdf.js';
import { isGeminiConfigured } from './gemini.js';
import { config } from './config.js';
import {
  TicketPriority,
  TicketStatus,
  DocumentCategory,
  VersionStatus,
  Role,
} from './types.js';
import {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  createTicketSchema,
  updateTicketStatusSchema,
  addTicketMessageSchema,
  chatQuerySchema,
  createDocumentSchema,
  updateVersionStatusSchema,
  createAreaSchema,
  createProcedureSchema,
  createFaqSchema,
} from './validation/schemas.js';

export const apiRouter = Router();
apiRouter.use(queryOnlyRouter);
apiRouter.use(documentRouter);
apiRouter.use(assistanceRouter);
apiRouter.use(chatRouter);
// Legacy catalogue content is never evidence in the institutional portal.
apiRouter.get(['/procedures','/faqs'], (_req,res) => res.json({success:true,data:[]}));
apiRouter.get(['/procedures/:slug','/documents/:id'], (_req,res) => res.status(404).json({success:false,error:{code:"NOT_FOUND",message:"Fuente no publicada en este recorrido."}}));
apiRouter.get('/documents', (_req,res) => res.json({success:true,data:[]}));

// Multer memory storage for uploads with 25MB limit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: (config.maxUploadMb || 25) * 1024 * 1024 },
});

function sendSuccess(res: Response, data: any, status = 200) {
  return res.status(status).json({ success: true, data: safePublicValue(data) });
}

function sendError(res: Response, message: string, code = 'ERROR', status = 400) {
  return res.status(status).json({ success: false, error: { code, message } });
}

// =========================================================================
// 1. AUTHENTICATION & SESSION ROUTES
// =========================================================================

apiRouter.post('/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      parsed.error.issues[0]?.message || 'Datos de inicio de sesión incompletos.',
      'VALIDATION_ERROR'
    );
  }

  const { identifier, password } = parsed.data;

  try {
    const user = await dbService.findUserByEmailOrCode(identifier);
    if (!user) {
      return sendError(res, 'Credenciales incorrectas.', 'INVALID_CREDENTIALS', 401);
    }

    if (user.status !== 'ACTIVE') {
      return sendError(
        res,
        'Tu cuenta se encuentra inactiva o bloqueada. Contacta a la administración de la UNSCH.',
        'ACCOUNT_LOCKED',
        403
      );
    }

    // STRICT BCRYPT CHECK ONLY: No hardcoded shortcuts or universal passwords
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return sendError(res, 'Credenciales incorrectas.', 'INVALID_CREDENTIALS', 401);
    }

    // Create session in PostgreSQL
    const token = await createSession(user.id);

    // Update lastLoginAt
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Audit log
    await dbService.logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGIN_SUCCESS',
      module: 'AUTH',
      ipAddress: req.ip || '127.0.0.1',
    });

    // Set HttpOnly cookie
    res.cookie('yachay_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProduction,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return sendSuccess(res, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        universityCode: user.universityCode,
        role: user.role,
        status: user.status,
        avatarUrl: user.avatarUrl,
      },
      profile: user.studentProfile || user.staffProfile,
      token,
    });
  } catch (err: any) {
    console.error('[Auth Login Error]:', err);
    return sendError(res, 'Error al autenticar usuario.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/auth/demo-switch', async (req, res) => {
  if (!config.demoMode) {
    return sendError(
      res,
      'El acceso rápido de demostración está desactivado en este entorno.',
      'FORBIDDEN',
      403
    );
  }

  const { role } = req.body as { role: Role };
  try {
    const targetUser = await prisma.user.findFirst({
      where: { role, status: 'ACTIVE' },
      include: {
        studentProfile: true,
        staffProfile: {
          include: {
            area: true,
          },
        },
      },
    });

    if (!targetUser) {
      return sendError(res, 'Usuario de demostración para este rol no encontrado en la base de datos.', 'NOT_FOUND', 404);
    }

    const token = await createSession(targetUser.id);
    await prisma.user.update({
      where: { id: targetUser.id },
      data: { lastLoginAt: new Date() },
    });

    res.cookie('yachay_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProduction,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return sendSuccess(res, {
      user: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        universityCode: targetUser.universityCode,
        role: targetUser.role,
        status: targetUser.status,
        avatarUrl: targetUser.avatarUrl,
      },
      profile: targetUser.studentProfile || targetUser.staffProfile,
      token,
    });
  } catch (err: any) {
    console.error('[Demo Switch Error]:', err);
    return sendError(res, 'Error al procesar cambio de sesión.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/auth/logout', async (req: AuthenticatedRequest, res) => {
  const authHeader = req.headers.authorization;
  const token =
    (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : null) ||
    req.cookies?.yachay_session;

  if (token && token !== 'LOGGED_OUT') {
    await destroySession(token);
  }

  res.cookie('yachay_session', 'LOGGED_OUT', {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return sendSuccess(res, { message: 'Sesión cerrada correctamente.' });
});

apiRouter.get('/auth/me', async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    return sendError(res, 'No autenticado', 'UNAUTHORIZED', 401);
  }

  try {
    const unreadCount = await prisma.notification.count({
      where: { userId: req.user.id, readAt: null },
    });

    return sendSuccess(res, {
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        universityCode: req.user.universityCode,
        role: req.user.role,
        status: req.user.status,
        avatarUrl: req.user.avatarUrl,
      },
      profile: req.user.studentProfile || req.user.staffProfile,
      unreadNotificationsCount: unreadCount,
      geminiConfigured: isGeminiConfigured(),
    });
  } catch (err: any) {
    return sendError(res, 'Error al cargar perfil.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/auth/forgot-password', async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 'Ingresa tu código o correo universitario.', 'VALIDATION_ERROR');
  }

  const { identifier } = parsed.data;
  try {
    const user = await dbService.findUserByEmailOrCode(identifier);
    if (!user) {
      // Prevent user enumeration
      return sendSuccess(res, {
        message: 'Si el correo o código corresponde a un usuario activo de la UNSCH, recibirás las instrucciones de recuperación.',
        demoRecoveryCode: '839201',
      });
    }

    // Generate real cryptographic reset token in PostgreSQL
    const { token, code } = await dbService.createPasswordResetToken(user.id);

    console.log(`[PASSWORD RESET GENERATED] User: ${user.email} | Code: ${code} | Token: ${token}`);

    await dbService.logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'PASSWORD_RESET_REQUESTED',
      module: 'AUTH',
      details: `Código de recuperación generado: ${code}`,
      ipAddress: req.ip || '127.0.0.1',
    });

    return sendSuccess(res, {
      message: 'Instrucciones generadas. En entorno universitario o de desarrollo puedes usar el código de verificación.',
      resetToken: token,
      demoRecoveryCode: code,
    });
  } catch (err: any) {
    return sendError(res, 'Error al solicitar recuperación.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/auth/reset-password', async (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      parsed.error.issues[0]?.message || 'Datos de restablecimiento incompletos.',
      'VALIDATION_ERROR'
    );
  }

  const { token, newPassword } = parsed.data;

  try {
    const hash = await bcrypt.hash(newPassword, 10);
    const user = await dbService.resetPasswordWithToken(token, hash);

    await dbService.logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'PASSWORD_RESET_SUCCESS',
      module: 'AUTH',
      ipAddress: req.ip || '127.0.0.1',
    });

    return sendSuccess(res, {
      message: 'Contraseña restablecida exitosamente. Por favor inicia sesión con tu nueva contraseña.',
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Error al restablecer la contraseña.', 'INVALID_TOKEN', 400);
  }
});

// =========================================================================
// 2. TICKETS DE ATENCIÓN (ESTUDIANTE, STAFF Y ADMIN)
// =========================================================================

apiRouter.get('/tickets', requireAuth, async (req: AuthenticatedRequest, res) => {
  const { status, category, priority, search } = req.query;

  try {
    const filters: any = {};
    if (status && status !== 'ALL') filters.status = status;
    if (priority && priority !== 'ALL') filters.priority = priority;
    if (typeof search === 'string') filters.search = search;

    // RBAC: strict enforcement
    if (req.user!.role === 'STUDENT') {
      filters.studentId = req.user!.id;
    } else if (req.user!.role === 'STAFF') {
      const areaId = req.user!.staffProfile?.areaId;
      filters.staffAccess = {userId:req.user!.id,areaId};
    }

    const tickets = await dbService.listTickets(filters);

    const enriched = tickets.map((t) => ({
      ...t,
      areaName: t.area?.name || 'Área General',
      studentName: t.student?.name || 'Estudiante UNSCH',
      studentCode: t.student?.universityCode || '20240000',
      assignedToName: t.assignedTo?.name || undefined,
    }));

    return sendSuccess(res, enriched);
  } catch (err: any) {
    console.error('[List Tickets Error]:', err);
    return sendError(res, 'Error al consultar tickets.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/tickets', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = createTicketSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      parsed.error.issues[0]?.message || 'Datos del ticket incompletos.',
      'VALIDATION_ERROR'
    );
  }

  const { subject, description, areaId, category, priority } = parsed.data;

  // Auto-route area if not provided
  let targetAreaId = areaId;
  if (!targetAreaId) {
    const areas = await prisma.area.findMany();
    const catLower = (category || '').toLowerCase();
    const matched = areas.find((a) => a.name.toLowerCase().includes(catLower));
    targetAreaId = matched ? matched.id : (areas[0]?.id || 'area-grados-titulos');
  }

  try {
    // Enforce studentId strictly from authenticated user (no body spoofing)
    const ticket = await dbService.transaction(async db=>{
    const ticket = await db.createTicket({
      studentId: req.user!.id,
      areaId: targetAreaId,
      category: category || 'Trámites y Servicios',
      subject,
      description,
      priority: priority as TicketPriority,
    });

    // Notify responsible staff of the target area
    const staffMembers = await prisma.staffProfile.findMany({
      where: { areaId: targetAreaId },
      include: { user: true },
    });

    for (const sm of staffMembers) {
      await db.createNotification({
        userId: sm.userId,
        type: 'TICKET_UPDATE',
        title: `Nuevo Ticket: ${ticket.code}`,
        message: `${subject.slice(0, 60)}... asignado a tu área.`,
        targetUrl: `/staff/tickets/${ticket.id}`,
      });
    }

      return ticket;
    });

    return sendSuccess(res, ticket, 201);
  } catch (err: any) {
    console.error('[Create Ticket Error]:', err);
    return sendError(res, 'Error al registrar ticket.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/tickets/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const ticket = await dbService.getTicketById(req.params.id);
    if (!ticket) {
      return sendError(res, 'Ticket no encontrado.', 'NOT_FOUND', 404);
    }

    // RBAC: Students can only view their own tickets
    if (req.user!.role === 'STUDENT' && ticket.studentId !== req.user!.id) {
      return sendError(res, 'No tienes permiso para consultar este ticket.', 'FORBIDDEN', 403);
    }

    // RBAC: Staff can only view tickets from their area or assigned to them
    if (req.user!.role === 'STAFF') {
      const staffAreaId = req.user!.staffProfile?.areaId;
      if (!canAccessCase(req.user!, ticket)) {
        return sendError(res, 'No tienes acceso a tickets de otra área.', 'FORBIDDEN', 403);
      }
    }

    // Filter out internal messages for students
    let messages = ticket.messages;
    if (req.user!.role === 'STUDENT') {
      messages = messages.filter((m) => !m.isInternal);
    }

    return sendSuccess(res, {
      ticket: {
        ...safePublicValue(ticket),
        messages: safePublicValue(messages),
        events: req.user!.role === 'STUDENT' ? [] : safePublicValue(ticket.events),
        areaName: ticket.area?.name || 'Área General',
        targetResponseHours: ticket.area?.targetResponseHours || 24,
        studentName: ticket.student?.name || 'Estudiante UNSCH',
        studentCode: ticket.student?.universityCode || '20240000',
        studentFaculty: ticket.student?.studentProfile?.faculty,
        studentSchool: ticket.student?.studentProfile?.school,
        assignedToName: ticket.assignedTo?.name || undefined,
      },
      messages: safePublicValue(messages),
      events: req.user!.role === 'STUDENT' ? [] : safePublicValue(ticket.events),
      attachments: ticket.attachments,
    });
  } catch (err: any) {
    return sendError(res, 'Error al obtener ticket.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.patch('/tickets/:id/status', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = updateTicketStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 'Estado de ticket no válido.', 'VALIDATION_ERROR');
  }

  const { status, comment } = parsed.data;

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: req.params.id },
      include: { area: true },
    });

    if (!ticket) return sendError(res, 'Ticket no encontrado.', 'NOT_FOUND', 404);

    // RBAC: Students cannot arbitrarily update status (except closing or rating)
    if (req.user!.role === 'STUDENT') {
      if (ticket.studentId !== req.user!.id) {
        return sendError(res, 'No autorizado.', 'FORBIDDEN', 403);
      }
      if (status !== 'CLOSED') {
        return sendError(res, 'Los estudiantes sólo pueden cerrar sus tickets.', 'FORBIDDEN', 403);
      }
    }

    if (req.user!.role === 'STAFF') {
      const staffAreaId = req.user!.staffProfile?.areaId;
      if (!canAccessCase(req.user!, ticket)) {
        return sendError(res, 'No puedes modificar tickets de otra área.', 'FORBIDDEN', 403);
      }
    }

    const updated = await dbService.transaction(async db=>{
    const updated = await db.updateTicketStatus(
      ticket.id,
      status as TicketStatus,
      req.user!.id,
      comment
    );

    // Notify student
    await db.createNotification({
      userId: ticket.studentId,
      type: 'TICKET_UPDATE',
      title: `Actualización de Ticket: ${ticket.code}`,
      message: `Tu ticket ha cambiado al estado ${status}.${comment ? ` Motivo: ${comment}` : ''}`,
      targetUrl: `/student/tickets/${ticket.id}`,
    });

      return updated;
    });

    return sendSuccess(res, updated);
  } catch (err: any) {
    return sendError(res, 'Error al actualizar estado del ticket.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/tickets/:id/messages', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = addTicketMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 'El mensaje no puede estar vacío.', 'VALIDATION_ERROR');
  }

  const { message, isInternal } = parsed.data;

  try {
    const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id } });
    if (!ticket) return sendError(res, 'Ticket no encontrado.', 'NOT_FOUND', 404);

    if (!canAccessCase(req.user!, ticket)) return sendError(res, 'No autorizado.', 'FORBIDDEN', 403);
    // RBAC check
    if (req.user!.role === 'STUDENT') {
      if (ticket.studentId !== req.user!.id) {
        return sendError(res, 'No autorizado para responder en este ticket.', 'FORBIDDEN', 403);
      }
      if (isInternal) {
        return sendError(res, 'Los estudiantes no pueden enviar notas internas.', 'FORBIDDEN', 403);
      }
    }

    const msg = await dbService.transaction(async db=>{
    const msg = await db.addTicketMessage({
      ticketId: ticket.id,
      authorId: req.user!.id,
      message,
      isInternal: Boolean(isInternal),
    });

    // Notify recipient
    if (req.user!.role === 'STUDENT') {
      // Notify assigned staff or area
      if (ticket.assignedToId) {
        await db.createNotification({
          userId: ticket.assignedToId,
          type: 'TICKET_MESSAGE',
          title: `Nueva respuesta en ${ticket.code}`,
          message: `${req.user!.name} respondió en el ticket.`,
          targetUrl: `/staff/tickets/${ticket.id}`,
        });
      }
    } else {
      // Staff or admin responded - notify student if not internal note
      if (!isInternal) {
        await db.createNotification({
          userId: ticket.studentId,
          type: 'TICKET_MESSAGE',
          title: `Respuesta en tu ticket ${ticket.code}`,
          message: `${req.user!.name} de la mesa de ayuda ha respondido a tu consulta.`,
          targetUrl: `/student/tickets/${ticket.id}`,
        });
      }
    }

      return msg;
    });

    return sendSuccess(res, msg, 201);
  } catch (err: any) {
    return sendError(res, 'Error al enviar mensaje.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/tickets/:id/assign', requireRole(['ADMIN', 'STAFF']), async (req: AuthenticatedRequest, res) => {
  const { assignedToId } = req.body;
  if (!assignedToId) return sendError(res, 'ID del personal requerido.', 'VALIDATION_ERROR');

  try {
    const existing = await prisma.ticket.findUnique({where:{id:req.params.id}});
    if(!existing||!canAccessCase(req.user!,existing))return sendError(res,'No autorizado.','FORBIDDEN',403);
    const assignee=await prisma.user.findUnique({where:{id:assignedToId},include:{staffProfile:true}});
    if(!assignee||assignee.role!=='STAFF'||assignee.status!=='ACTIVE'||assignee.staffProfile?.areaId!==existing.areaId)return sendError(res,'Destino fuera del área.','FORBIDDEN',403);
    const ticket = await dbService.assignTicket(req.params.id, assignedToId, req.user!.id);
    return sendSuccess(res, ticket);
  } catch (err: any) {
    return sendError(res, 'Error al asignar ticket.', 'INTERNAL_ERROR', 500);
  }
});

// =========================================================================
// 3. PROCEDURES & FAQS
// =========================================================================

apiRouter.get('/procedures', async (req, res) => {
  const { category } = req.query;
  try {
    const list = await dbService.listProcedures(typeof category === 'string' ? category : undefined);
    return sendSuccess(res, list);
  } catch (err: any) {
    return sendError(res, 'Error al consultar trámites.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/procedures/:slug', async (req, res) => {
  try {
    const proc = await dbService.getProcedureBySlug(req.params.slug);
    if (!proc) return sendError(res, 'Trámite no encontrado.', 'NOT_FOUND', 404);
    return sendSuccess(res, proc);
  } catch (err: any) {
    return sendError(res, 'Error al consultar detalle del trámite.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/admin/procedures', requireRole(['ADMIN', 'STAFF']), async (req: AuthenticatedRequest, res) => {
  const parsed = createProcedureSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, parsed.error.issues[0]?.message || 'Datos del trámite inválidos.', 'VALIDATION_ERROR');
  }

  const { name, slug, description, category, areaId, modality, estimatedTime, cost } = parsed.data;

  try {
    const proc = await prisma.procedure.create({
      data: {
        name,
        slug,
        description: description || '',
        category: category || 'ACADEMIC',
        areaId,
        modality: modality || 'VIRTUAL',
        estimatedTime: estimatedTime || '15 días hábiles',
        cost: cost || 'Gratuito',
      },
    });

    await dbService.logAudit({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'PROCEDURE_CREATED',
      module: 'PROCEDURES',
      details: `Trámite creado: ${proc.name}`,
      ipAddress: req.ip || '127.0.0.1',
    });

    return sendSuccess(res, proc, 201);
  } catch (err: any) {
    return sendError(res, 'Error al registrar trámite.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/faqs', async (req, res) => {
  const { category } = req.query;
  try {
    const faqs = await dbService.listFaqs(typeof category === 'string' ? category : undefined);
    return sendSuccess(res, faqs);
  } catch (err: any) {
    return sendError(res, 'Error al consultar preguntas frecuentes.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/admin/faqs', requireRole(['ADMIN', 'STAFF']), async (req: AuthenticatedRequest, res) => {
  const parsed = createFaqSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, parsed.error.issues[0]?.message || 'Datos inválidos para FAQ.', 'VALIDATION_ERROR');
  }

  const { question, answer, category } = parsed.data;

  try {
    const faq = await prisma.fAQ.create({
      data: {
        question,
        answer,
        category: category || 'GENERAL',
        status: 'PUBLISHED',
      },
    });

    return sendSuccess(res, faq, 201);
  } catch (err: any) {
    return sendError(res, 'Error al crear FAQ.', 'INTERNAL_ERROR', 500);
  }
});

// =========================================================================
// 4. UNIVERSITY AREAS
// =========================================================================

apiRouter.get('/areas', async (req, res) => {
  try {
    const areas = await dbService.listAreas();
    return sendSuccess(res, areas);
  } catch (err: any) {
    return sendError(res, 'Error al obtener áreas universitarias.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/admin/areas', requireRole('ADMIN'), async (req, res) => {
  try {
    const areas = await dbService.listAreas();
    return sendSuccess(res, areas);
  } catch (err: any) {
    return sendError(res, 'Error al obtener áreas universitarias.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/admin/areas', requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
  const parsed = createAreaSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, parsed.error.issues[0]?.message || 'Datos del área inválidos.', 'VALIDATION_ERROR');
  }

  const { name, description, contactEmail, phone, targetResponseHours, responsibleUserId } = parsed.data;

  try {
    const area = await prisma.area.create({
      data: {
        name,
        description: description || '',
        contactEmail,
        phone: phone || '',
        targetResponseHours: Number(targetResponseHours) || 24,
        responsibleUserId,
      },
    });

    await dbService.logAudit({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'AREA_CREATED',
      module: 'AREAS',
      details: `Área creada: ${area.name}`,
      ipAddress: req.ip || '127.0.0.1',
    });

    return sendSuccess(res, area, 201);
  } catch (err: any) {
    return sendError(res, 'Error al crear área.', 'INTERNAL_ERROR', 500);
  }
});

// =========================================================================
// 5. DOCUMENTS & REAL PDF EXTRACTION / PGVECTOR INGESTION
// =========================================================================

apiRouter.get('/documents', async (req, res) => {
  const { category } = req.query;
  try {
    const docs = await dbService.listDocuments(typeof category === 'string' ? category : undefined);
    return sendSuccess(res, docs);
  } catch (err: any) {
    return sendError(res, 'Error al obtener documentos.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/documents/:id', async (req, res) => {
  try {
    const doc = await dbService.getDocumentById(req.params.id);
    if (!doc) return sendError(res, 'Documento no encontrado.', 'NOT_FOUND', 404);
    return sendSuccess(res, doc);
  } catch (err: any) {
    return sendError(res, 'Error al obtener documento.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/admin/documents', requireRole('ADMIN'), async (req, res) => {
  try {
    const docs = await dbService.listDocuments();
    const enriched = docs.map((d) => {
      const activeVer = d.versions.find((v) => v.status === 'ACTIVE');
      const totalChunks = d.versions.reduce((sum, v) => sum + (v._count?.chunks || 0), 0);
      return {
        ...d,
        activeVersion: activeVer,
        totalChunks,
      };
    });
    return sendSuccess(res, enriched);
  } catch (err: any) {
    return sendError(res, 'Error al listar documentos en administración.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/admin/documents', requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
  const parsed = createDocumentSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, parsed.error.issues[0]?.message || 'Datos del documento inválidos.', 'VALIDATION_ERROR');
  }

  const { title, category, description } = parsed.data;

  try {
    const doc = await prisma.document.create({
      data: {
        title,
        category: category as DocumentCategory,
        description: description || '',
      },
    });

    await dbService.logAudit({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'DOCUMENT_CREATED',
      module: 'DOCUMENTS',
      details: `Documento creado: ${doc.title}`,
      ipAddress: req.ip || '127.0.0.1',
    });

    return sendSuccess(res, doc, 201);
  } catch (err: any) {
    return sendError(res, 'Error al crear documento.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post(
  '/admin/documents/:id/versions',
  requireRole('ADMIN'),
  upload.single('file'),
  async (req: AuthenticatedRequest, res) => {
    const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
    if (!doc) return sendError(res, 'Documento no encontrado.', 'NOT_FOUND', 404);

    const { version, publicationDate, effectiveFrom, effectiveUntil, contentText } = req.body;
    if (!version) return sendError(res, 'El identificador de versión es obligatorio.', 'VALIDATION_ERROR');

    try {
      const fileName = req.file ? req.file.originalname : `documento_${version}.pdf`;

      // 1. Create DocumentVersion record in PostgreSQL
      const newVersion = await prisma.documentVersion.create({
        data: {
          documentId: doc.id,
          version: String(version).trim(),
          publicationDate: publicationDate ? new Date(publicationDate) : new Date(),
          effectiveFrom: effectiveFrom ? new Date(effectiveFrom) : new Date(),
          effectiveUntil: effectiveUntil ? new Date(effectiveUntil) : null,
          status: 'DRAFT',
          filePath: `/uploads/documents/${fileName}`,
          fileName,
          mimeType: req.file?.mimetype || 'application/pdf',
          fileSize: req.file?.size || (contentText ? contentText.length : 0),
          processingStatus: 'PENDING',
          uploadedById: req.user!.id,
        },
      });

      // 2. If real PDF was uploaded, perform real PDF validation, text extraction & pgvector ingestion
      if (req.file) {
        const val = validatePdfBuffer(req.file.buffer);
        if (!val.valid) {
          await prisma.documentVersion.update({
            where: { id: newVersion.id },
            data: { processingStatus: 'ERROR', processingError: val.error },
          });
          return sendError(res, val.error || 'Archivo PDF no válido.', 'INVALID_FILE', 400);
        }

        // Process PDF with pdf-parse and pgvector
        try {
          await processAndIngestPdf(newVersion.id, req.file.buffer, req.file.originalname);
          // Set as ACTIVE and deactivate other versions of this document
          await prisma.documentVersion.updateMany({
            where: { documentId: doc.id, id: { not: newVersion.id }, status: 'ACTIVE' },
            data: { status: 'ARCHIVED' },
          });
          await prisma.documentVersion.update({
            where: { id: newVersion.id },
            data: { status: 'ACTIVE' },
          });
        } catch (pdfErr: any) {
          console.error('[PDF Ingestion Failed]:', pdfErr);
        }
      } else if (contentText && typeof contentText === 'string' && contentText.trim().length > 0) {
        // Fallback text parsing if provided directly
        try {
          await processDocumentVersionText(newVersion.id, contentText, doc.title, doc.category);
          await prisma.documentVersion.updateMany({
            where: { documentId: doc.id, id: { not: newVersion.id }, status: 'ACTIVE' },
            data: { status: 'ARCHIVED' },
          });
          await prisma.documentVersion.update({
            where: { id: newVersion.id },
            data: { status: 'ACTIVE' },
          });
        } catch (txtErr: any) {
          console.error('[Text Version Ingestion Failed]:', txtErr);
        }
      }

      await dbService.logAudit({
        userId: req.user!.id,
        userName: req.user!.name,
        userRole: req.user!.role,
        action: 'DOCUMENT_VERSION_UPLOADED',
        module: 'DOCUMENTS',
        details: `Versión ${newVersion.version} subida para ${doc.title}`,
        ipAddress: req.ip || '127.0.0.1',
      });

      return sendSuccess(res, newVersion, 201);
    } catch (err: any) {
      console.error('[Create Version Error]:', err);
      return sendError(res, 'Error al registrar versión del documento.', 'INTERNAL_ERROR', 500);
    }
  }
);

apiRouter.patch('/admin/documents/versions/:versionId/status', requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
  const parsed = updateVersionStatusSchema.safeParse(req.body);
  if (!parsed.success) return sendError(res, 'Estado no válido.', 'VALIDATION_ERROR');

  const { status } = parsed.data;

  try {
    const version = await prisma.documentVersion.findUnique({
      where: { id: req.params.versionId },
      include: { document: true },
    });

    if (!version) return sendError(res, 'Versión no encontrada.', 'NOT_FOUND', 404);

    if (status === 'ACTIVE') {
      // Deactivate other active versions of the same document
      await prisma.documentVersion.updateMany({
        where: { documentId: version.documentId, id: { not: version.id }, status: 'ACTIVE' },
        data: { status: 'ARCHIVED' },
      });
    }

    const updated = await prisma.documentVersion.update({
      where: { id: version.id },
      data: { status: status as VersionStatus },
    });

    return sendSuccess(res, updated);
  } catch (err: any) {
    return sendError(res, 'Error al actualizar estado de la versión.', 'INTERNAL_ERROR', 500);
  }
});

// =========================================================================
// 6. NOTIFICATIONS
// =========================================================================

apiRouter.get('/notifications', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const list = await dbService.getUserNotifications(req.user!.id);
    return sendSuccess(res, list);
  } catch (err: any) {
    return sendError(res, 'Error al cargar notificaciones.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.patch('/notifications/:id/read', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    await dbService.markNotificationAsRead(req.params.id, req.user!.id);
    return sendSuccess(res, { message: 'Notificación marcada como leída.' });
  } catch (err: any) {
    return sendError(res, 'Error al actualizar notificación.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/notifications/read-all', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    await dbService.markAllNotificationsAsRead(req.user!.id);
    return sendSuccess(res, { message: 'Todas las notificaciones marcadas como leídas.' });
  } catch (err: any) {
    return sendError(res, 'Error al actualizar notificaciones.', 'INTERNAL_ERROR', 500);
  }
});

// =========================================================================
// 7. REAL ANALYTICS DASHBOARDS (POSTGRESQL QUERIES ONLY)
// =========================================================================

apiRouter.get('/analytics/admin', requireRole('ADMIN'), async (req, res) => {
  try {
    const data = await dbService.getAdminAnalytics();
    return sendSuccess(res, data);
  } catch (err: any) {
    console.error('[Admin Analytics Error]:', err);
    return sendError(res, 'Error al calcular analíticas de administración.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/analytics/staff', requireRole(['STAFF', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const areaId = req.user!.staffProfile?.areaId;
    const data = await dbService.getStaffAnalytics(areaId,req.user!.role==='STAFF'?req.user!.id:undefined);
    return sendSuccess(res, data);
  } catch (err: any) {
    console.error('[Staff Analytics Error]:', err);
    return sendError(res, 'Error al calcular analíticas del área.', 'INTERNAL_ERROR', 500);
  }
});

// =========================================================================
// 8. USER MANAGEMENT & AUDIT (ADMIN ONLY)
// =========================================================================

apiRouter.get('/admin/users', requireRole('ADMIN'), async (req, res) => {
  try {
    const users = await dbService.listUsers();
    return sendSuccess(res, users);
  } catch (err: any) {
    return sendError(res, 'Error al listar usuarios.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.patch('/admin/users/:id/status', requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
  const { status } = req.body;
  if (!['ACTIVE', 'INACTIVE', 'BLOCKED'].includes(status)) {
    return sendError(res, 'Estado no válido.', 'VALIDATION_ERROR');
  }

  try {
    const updated = await dbService.updateUserStatus(req.params.id, status);

    await dbService.logAudit({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'USER_STATUS_UPDATED',
      module: 'USERS',
      details: `Usuario ${updated.email} cambió a estado ${status}`,
      ipAddress: req.ip || '127.0.0.1',
    });

    return sendSuccess(res, updated);
  } catch (err: any) {
    return sendError(res, 'Error al actualizar estado del usuario.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/admin/audit-logs', requireRole('ADMIN'), async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return sendSuccess(res, logs);
  } catch (err: any) {
    return sendError(res, 'Error al consultar registros de auditoría.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/admin/knowledge-gaps', requireRole('ADMIN'), async (req, res) => {
  try {
    const gaps = await prisma.knowledgeGap.findMany({
      orderBy: { occurrences: 'desc' },
    });
    return sendSuccess(res, gaps);
  } catch (err: any) {
    return sendError(res, 'Error al consultar gaps de conocimiento.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.patch('/admin/knowledge-gaps/:id/status', requireRole('ADMIN'), async (req, res) => {
  const { status } = req.body;
  try {
    const updated = await prisma.knowledgeGap.update({
      where: { id: req.params.id },
      data: { status },
    });
    return sendSuccess(res, updated);
  } catch (err: any) {
    return sendError(res, 'Error al actualizar gap de conocimiento.', 'INTERNAL_ERROR', 500);
  }
});

// =========================================================================
// 9. CHAT RAG CONVERSATIONS & EVIDENCE SEARCH
// =========================================================================

apiRouter.get('/chat/conversations', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const list = await prisma.conversation.findMany({
      where: { userId: req.user!.id },
      include: {
        _count: { select: { messages: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return sendSuccess(res, list);
  } catch (err: any) {
    return sendError(res, 'Error al listar conversaciones.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/chat/conversations', requireAuth, async (req: AuthenticatedRequest, res) => {
  const { title } = req.body;
  try {
    const conv = await prisma.conversation.create({
      data: {
        userId: req.user!.id,
        title: title || 'Nueva Consulta Académica',
      },
    });
    return sendSuccess(res, conv, 201);
  } catch (err: any) {
    return sendError(res, 'Error al crear conversación.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.get('/chat/conversations/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const conv = await prisma.conversation.findUnique({
      where: { id: req.params.id },
      include: {
        messages: {
          include: {
            citations: true,
            feedback: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conv) return sendError(res, 'Conversación no encontrada.', 'NOT_FOUND', 404);

    if (conv.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return sendError(res, 'No tienes permiso para acceder a esta conversación.', 'FORBIDDEN', 403);
    }

    return sendSuccess(res, conv);
  } catch (err: any) {
    return sendError(res, 'Error al cargar conversación.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.delete('/chat/conversations/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const conv = await prisma.conversation.findUnique({
      where: { id: req.params.id },
    });

    if (!conv) return sendError(res, 'Conversación no encontrada.', 'NOT_FOUND', 404);

    if (conv.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return sendError(res, 'No autorizado.', 'FORBIDDEN', 403);
    }

    await prisma.conversation.delete({ where: { id: req.params.id } });
    return sendSuccess(res, { message: 'Conversación eliminada exitosamente.' });
  } catch (err: any) {
    return sendError(res, 'Error al eliminar conversación.', 'INTERNAL_ERROR', 500);
  }
});

apiRouter.post('/chat/query', async (req: AuthenticatedRequest, res) => {
  const parsed = chatQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 'La consulta académica no puede estar vacía.', 'VALIDATION_ERROR');
  }

  const { prompt, category, conversationId } = parsed.data;

  try {
    let history: { role: 'USER' | 'ASSISTANT'; content: string }[] = [];

    // Load recent history if in an existing conversation
    if (conversationId) {
      const pastMessages = await prisma.chatMessage.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'desc' },
        take: 6,
      });
      history = pastMessages.reverse().map((m) => ({
        role: m.role as 'USER' | 'ASSISTANT',
        content: m.content,
      }));
    }

    // Execute real RAG with pgvector cosine similarity search
    const ragResult = await answerQueryWithRag(prompt, history, category);

    // Persist conversation and messages if authenticated
    let createdMsgId = '';
    if (req.user && conversationId) {
      // Save user prompt
      await prisma.chatMessage.create({
        data: {
          conversationId,
          role: 'USER',
          content: prompt,
        },
      });

      // Save assistant response
      const assistantMsg = await prisma.chatMessage.create({
        data: {
          conversationId,
          role: 'ASSISTANT',
          content: ragResult.answer,
          category: ragResult.category,
          supportLevel: ragResult.supportLevel,
        },
      });
      createdMsgId = assistantMsg.id;

      // Save citations
      for (const cit of ragResult.citations) {
        await prisma.answerCitation.create({
          data: {
            messageId: assistantMsg.id,
            documentVersionId: cit.documentVersionId,
            documentTitle: cit.documentTitle,
            version: cit.version,
            documentChunkId: cit.documentChunkId,
            pageStart: cit.pageStart,
            pageEnd: cit.pageEnd,
            sectionTitle: cit.sectionTitle,
            excerpt: cit.excerpt,
            position: cit.position,
          },
        });
      }

      // Update conversation timestamp
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      });
    }

    return sendSuccess(res, {
      messageId: createdMsgId || `temp-${Date.now()}`,
      answer: ragResult.answer,
      category: ragResult.category,
      supportLevel: ragResult.supportLevel,
      citations: ragResult.citations,
      followUpQuestions: ragResult.followUpQuestions,
      suggestCreateTicket: ragResult.suggestCreateTicket,
    });
  } catch (err: any) {
    console.error('[Chat Query Error]:', err);
    return sendError(res, 'Error al procesar consulta con YachayBot UNSCH.', 'INTERNAL_ERROR', 500);
  }
});
