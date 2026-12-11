import { prisma } from './prisma.js';
import { Role, TicketStatus, TicketPriority, DocumentCategory, VersionStatus } from '../types.js';
import crypto from 'crypto';
import type {Prisma} from '@prisma/client';

export class DatabaseService {
  constructor(private client: Prisma.TransactionClient = prisma) {}
  async transaction<T>(work: (service: DatabaseService) => Promise<T>): Promise<T> {
    if (this.client !== prisma) return work(this);
    return prisma.$transaction(tx => work(new DatabaseService(tx)));
  }

  // =========================================================================
  // 1. USERS & PROFILES
  // =========================================================================

  async findUserByEmailOrCode(identifier: string) {
    const trimmed = identifier.trim();
    return await this.client.user.findFirst({
      where: {
        OR: [
          { email: { equals: trimmed, mode: 'insensitive' } },
          { universityCode: { equals: trimmed, mode: 'insensitive' } },
        ],
      },
      include: {
        studentProfile: true,
        staffProfile: {
          include: {
            area: true,
          },
        },
      },
    });
  }

  async findUserById(id: string) {
    return await this.client.user.findUnique({
      where: { id },
      include: {
        studentProfile: true,
        staffProfile: {
          include: {
            area: true,
          },
        },
      },
    });
  }

  async listUsers(role?: Role) {
    return await this.client.user.findMany({
      where: role ? { role } : undefined,
      include: {
        studentProfile: true,
        staffProfile: {
          include: {
            area: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserStatus(id: string, status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED') {
    return await this.client.user.update({
      where: { id },
      data: { status },
    });
  }

  // =========================================================================
  // 2. AUDIT LOGS
  // =========================================================================

  async logAudit(entry: {
    userId?: string;
    userName?: string;
    userRole?: string;
    action: string;
    module: string;
    details?: string;
    ipAddress?: string;
    entityId?: string;
  }) {
    return await this.client.auditLog.create({
        data: {
          userId: entry.userId,
          action: entry.action,
          module: entry.module,
          entityId: entry.entityId,
          metadata: {userName:entry.userName||'Sistema',userRole:entry.userRole||'GUEST',details:entry.details||'',ipAddress:entry.ipAddress||'127.0.0.1'},
        },
      });
  }

  // =========================================================================
  // 3. PASSWORD RESET FLOW
  // =========================================================================

  async createPasswordResetToken(userId: string): Promise<{ token: string; code: string }> {
    // Generate secure token and 6-digit numeric OTP
    const rawToken = crypto.randomBytes(24).toString('hex');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const token = `${rawToken}-${code}`;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Invalidate prior unused tokens
    await this.client.passwordResetToken.deleteMany({
      where: { userId, usedAt: null },
    });

    await this.client.passwordResetToken.create({
      data: {
        tokenHash,
        userId,
        expiresAt,
      },
    });

    return { token, code };
  }

  async validatePasswordResetToken(token: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = await this.client.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record) return null;
    if (record.usedAt !== null) return null;
    if (new Date(record.expiresAt) < new Date()) return null;

    return record;
  }

  async resetPasswordWithToken(token: string, newPasswordHash: string) {
    const record = await this.validatePasswordResetToken(token);
    if (!record) {
      throw new Error('Token de recuperación inválido o expirado');
    }

    // Update password
    await this.client.user.update({
      where: { id: record.userId },
      data: { passwordHash: newPasswordHash },
    });

    // Mark token as used
    await this.client.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });

    // Terminate all existing sessions for security
    await this.client.session.deleteMany({
      where: { userId: record.userId },
    });

    return record.user;
  }

  // =========================================================================
  // 4. TICKETS & MESSAGES
  // =========================================================================

  async listTickets(filters: {
    studentId?: string;
    areaId?: string;
    assignedToId?: string;
    staffAccess?: {userId:string;areaId?:string};
    status?: TicketStatus;
    priority?: TicketPriority;
    search?: string;
  }) {
    const where: any = {};

    if(filters.staffAccess)where.AND=[{OR:[{assignedToId:filters.staffAccess.userId},...(filters.staffAccess.areaId?[{areaId:filters.staffAccess.areaId}]:[])]}];
    if (filters.studentId) where.studentId = filters.studentId;
    if (filters.areaId) where.areaId = filters.areaId;
    if (filters.assignedToId) where.assignedToId = filters.assignedToId;
    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.search) {
      where.OR = [
        { code: { contains: filters.search, mode: 'insensitive' } },
        { subject: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return await this.client.ticket.findMany({
      where,
      include: {
        student: {
          select: { id: true, name: true, email: true, universityCode: true, avatarUrl: true },
        },
        area: true,
        assignedTo: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        _count: {
          select: { messages: true, attachments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTicketById(id: string) {
    return await this.client.ticket.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            studentProfile: true,
          },
        },
        area: true,
        assignedTo: {
          include: {
            staffProfile: true,
          },
        },
        messages: {
          include: {
            author: {
              select: { id: true, name: true, email: true, role: true, avatarUrl: true },
            },
            attachments: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        events: {
          include: {
            actor: {
              select: { id: true, name: true, role: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: true,
      },
    });
  }

  async createTicket(data: {
    studentId: string;
    areaId: string;
    category: string;
    subject: string;
    description: string;
    priority?: TicketPriority;
  }): Promise<Prisma.TicketGetPayload<{include:{student:true;area:true}}>> {
    if(this.client===prisma)return this.transaction(db=>db.createTicket(data));
    await this.client.$executeRawUnsafe("SELECT pg_advisory_xact_lock(hashtext('ticket-code'))");
    // Generate sequential ticket code: TK-2026-XXXX
    const count = await this.client.ticket.count();
    const code = `TK-2026-${String(count + 101).padStart(4, '0')}`;

    const ticket = await this.client.ticket.create({
      data: {
        code,
        studentId: data.studentId,
        areaId: data.areaId,
        category: data.category,
        subject: data.subject,
        description: data.description,
        priority: data.priority || 'MEDIUM',
        status: 'PENDING',
      },
      include: {
        student: true,
        area: true,
      },
    });

    // Create initial event
    await this.client.ticketEvent.create({
      data: {
        ticketId: ticket.id,
        actorId: data.studentId,
        type: 'CREATED',
        toStatus: 'PENDING',
        description: 'Ticket registrado en la mesa de ayuda universitaria.',
      },
    });

    await this.logAudit({userId:data.studentId,action:'TICKET_CREATED',module:'TICKETS',entityId:ticket.id});
    return ticket;
  }

  async updateTicketStatus(
    ticketId: string,
    status: TicketStatus,
    actorId: string,
    comment?: string
  ): Promise<Prisma.TicketGetPayload<{}>> {
    if(this.client===prisma)return this.transaction(db=>db.updateTicketStatus(ticketId,status,actorId,comment));
    const updateData: any = { status };
    if (status === 'ANSWERED') {
      updateData.resolvedAt = new Date();
    } else if (status === 'CLOSED') {
      updateData.closedAt = new Date();
    }

    const ticket = await this.client.ticket.update({
      where: { id: ticketId },
      data: updateData,
    });

    await this.client.ticketEvent.create({
      data: {
        ticketId,
        actorId,
        type: 'STATUS_CHANGED',
        toStatus: status,
        description: `Estado actualizado a ${status}.${comment ? ` Motivo: ${comment}` : ''}`,
      },
    });

    await this.logAudit({userId:actorId,action:'TICKET_STATUS_CHANGED',module:'TICKETS',entityId:ticket.id});
    return ticket;
  }

  async assignTicket(ticketId: string, assignedToId: string, actorId: string): Promise<Prisma.TicketGetPayload<{include:{assignedTo:true}}>> {
    if(this.client===prisma)return this.transaction(db=>db.assignTicket(ticketId,assignedToId,actorId));
    const ticket = await this.client.ticket.update({
      where: { id: ticketId },
      data: {
        assignedToId,
        status: 'ASSIGNED',
      },
      include: { assignedTo: true },
    });

    await this.client.ticketEvent.create({
      data: {
        ticketId,
        actorId,
        type: 'ASSIGNED',
        toStatus: 'ASSIGNED',
        description: `Ticket asignado a ${ticket.assignedTo?.name || 'personal administrativo'}.`,
      },
    });

    await this.logAudit({userId:actorId,action:'TICKET_ASSIGNED',module:'TICKETS',entityId:ticket.id});
    return ticket;
  }

  async addTicketMessage(data: {
    ticketId: string;
    authorId: string;
    message: string;
    isInternal?: boolean;
  }): Promise<Prisma.TicketMessageGetPayload<{include:{author:{select:{id:true;name:true;role:true;avatarUrl:true}}}}>> {
    if(this.client===prisma)return this.transaction(db=>db.addTicketMessage(data));
    const msg = await this.client.ticketMessage.create({
      data: {
        ticketId: data.ticketId,
        authorId: data.authorId,
        message: data.message,
        isInternal: Boolean(data.isInternal),
      },
      include: {
        author: {
          select: { id: true, name: true, role: true, avatarUrl: true },
        },
      },
    });

    // Update ticket updatedAt
    await this.client.ticket.update({
      where: { id: data.ticketId },
      data: { updatedAt: new Date() },
    });

    await this.logAudit({userId:data.authorId,action:data.isInternal?'INTERNAL_NOTE_ADDED':'PUBLIC_MESSAGE_ADDED',module:'TICKETS',entityId:msg.id});
    return msg;
  }

  // =========================================================================
  // 5. AREAS
  // =========================================================================

  async listAreas() {
    return await this.client.area.findMany({
      include: {
        _count: {
          select: { tickets: true, procedures: true, staffProfiles: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getAreaById(id: string) {
    return await this.client.area.findUnique({
      where: { id },
      include: {
        procedures: true,
        staffProfiles: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  // =========================================================================
  // 6. PROCEDURES
  // =========================================================================

  async listProcedures(category?: string) {
    return await this.client.procedure.findMany({
      where: category && category !== 'ALL' ? { category } : undefined,
      include: {
        area: true,
        requirements: { orderBy: { position: 'asc' } },
        steps: { orderBy: { position: 'asc' } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getProcedureBySlug(slug: string) {
    return await this.client.procedure.findUnique({
      where: { slug },
      include: {
        area: true,
        requirements: { orderBy: { position: 'asc' } },
        steps: { orderBy: { position: 'asc' } },
        sourceDocumentVersion: {
          include: { document: true },
        },
      },
    });
  }

  // =========================================================================
  // 7. DOCUMENTS & VERSIONS
  // =========================================================================

  async listDocuments(category?: string) {
    return await this.client.document.findMany({
      where: category && category !== 'ALL' ? { category: category as DocumentCategory } : undefined,
      include: {
        versions: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: { chunks: true },
            },
          },
        },
      },
      orderBy: { title: 'asc' },
    });
  }

  async getDocumentById(id: string) {
    return await this.client.document.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { createdAt: 'desc' },
          include: {
            chunks: {
              take: 50,
              orderBy: { chunkIndex: 'asc' },
            },
          },
        },
      },
    });
  }

  // =========================================================================
  // 8. FAQS
  // =========================================================================

  async listFaqs(category?: string) {
    return await this.client.fAQ.findMany({
      where: category && category !== 'ALL' ? { category } : undefined,
      include: {
        sourceDocumentVersion: {
          include: { document: true },
        },
      },
      orderBy: { question: 'asc' },
    });
  }

  // =========================================================================
  // 9. NOTIFICATIONS
  // =========================================================================

  async getUserNotifications(userId: string) {
    return await this.client.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });
  }

  async markNotificationAsRead(id: string, userId: string) {
    return await this.client.notification.updateMany({
      where: { id, userId },
      data: { readAt: new Date() },
    });
  }

  async markAllNotificationsAsRead(userId: string) {
    return await this.client.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
  }

  async createNotification(data: {
    userId: string;
    type: string;
    title: string;
    message: string;
    targetUrl?: string;
  }): Promise<Prisma.NotificationGetPayload<{}>> {
    if(this.client===prisma)return this.transaction(db=>db.createNotification(data));
    const notification = await this.client.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        targetUrl: data.targetUrl || '/portal',
      },
    });
    await this.client.outbox.create({data:{eventType:'NOTIFICATION_CREATED',entityId:notification.id,payload:{notificationId:notification.id,userId:data.userId}}});
    return notification;
  }

  // =========================================================================
  // 10. REAL ANALYTICS (NO FAKE / HARDCODED METRICS)
  // =========================================================================

  async getAdminAnalytics() {
    const [
      totalTickets,
      pendingTickets,
      assignedTickets,
      inReviewTickets,
      answeredTickets,
      closedTickets,
      totalUsers,
      totalDocuments,
      activeVersions,
      areasWithCounts,
      knowledgeGaps,
      ragMessages,
      recentAuditLogs,
    ] = await Promise.all([
      this.client.ticket.count(),
      this.client.ticket.count({ where: { status: 'PENDING' } }),
      this.client.ticket.count({ where: { status: 'ASSIGNED' } }),
      this.client.ticket.count({ where: { status: 'IN_REVIEW' } }),
      this.client.ticket.count({ where: { status: 'ANSWERED' } }),
      this.client.ticket.count({ where: { status: 'CLOSED' } }),
      this.client.user.count(),
      this.client.document.count(),
      this.client.documentVersion.count({ where: { status: 'ACTIVE' } }),
      this.client.area.findMany({
        select: {
          id: true,
          name: true,
          _count: { select: { tickets: true } },
        },
      }),
      this.client.knowledgeGap.findMany({
        orderBy: { occurrences: 'desc' },
        take: 8,
      }),
      this.client.chatMessage.findMany({
        where: { role: 'ASSISTANT' },
        select: { supportLevel: true },
      }),
      this.client.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    // Calculate real resolution time on resolved tickets
    const resolvedList = await this.client.ticket.findMany({
      where: { status: { in: ['ANSWERED', 'CLOSED'] }, resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true },
    });

    let avgResolutionHours = 0;
    if (resolvedList.length > 0) {
      const totalMs = resolvedList.reduce((acc, t) => {
        return acc + (new Date(t.resolvedAt!).getTime() - new Date(t.createdAt).getTime());
      }, 0);
      avgResolutionHours = Math.round((totalMs / resolvedList.length / (1000 * 60 * 60)) * 10) / 10;
    }

    // RAG support level distribution
    const highSupport = ragMessages.filter((m) => m.supportLevel === 'HIGH').length;
    const medSupport = ragMessages.filter((m) => m.supportLevel === 'MEDIUM').length;
    const lowSupport = ragMessages.filter((m) => m.supportLevel === 'INSUFFICIENT').length;
    const totalRag = ragMessages.length;

    return {
      tickets: {
        total: totalTickets,
        pending: pendingTickets,
        assigned: assignedTickets,
        inReview: inReviewTickets,
        answered: answeredTickets,
        closed: closedTickets,
        // Map open/inProgress/resolved for frontend widgets backward compatibility
        open: pendingTickets,
        inProgress: assignedTickets + inReviewTickets,
        resolved: answeredTickets,
        avgResolutionHours,
        byArea: areasWithCounts.map((a) => ({
          areaId: a.id,
          name: a.name,
          ticketCount: a._count.tickets,
        })),
      },
      rag: {
        totalQueries: totalRag,
        highSupport,
        medSupport,
        lowSupport,
        satisfactionRate: totalRag > 0 ? Math.round(((highSupport + medSupport) / totalRag) * 100) : 100,
      },
      documents: {
        total: totalDocuments,
        activeVersions,
      },
      users: {
        total: totalUsers,
      },
      knowledgeGaps,
      recentAuditLogs,
    };
  }

  async getStaffAnalytics(areaId?: string,staffId?:string) {
    const whereArea = staffId ? {OR:[{assignedToId:staffId},...(areaId?[{areaId}]:[])]} : areaId ? {areaId} : {};

    const [total, pending, assigned, inReview, answered, closed] = await Promise.all([
      this.client.ticket.count({ where: whereArea }),
      this.client.ticket.count({ where: { ...whereArea, status: 'PENDING' } }),
      this.client.ticket.count({ where: { ...whereArea, status: 'ASSIGNED' } }),
      this.client.ticket.count({ where: { ...whereArea, status: 'IN_REVIEW' } }),
      this.client.ticket.count({ where: { ...whereArea, status: 'ANSWERED' } }),
      this.client.ticket.count({ where: { ...whereArea, status: 'CLOSED' } }),
    ]);

    return {
      totalTickets: total,
      pendingTickets: pending,
      assignedTickets: assigned,
      inReviewTickets: inReview,
      answeredTickets: answered,
      closedTickets: closed,
      // Compatibility mappings
      openTickets: pending,
      inProgressTickets: assigned + inReview,
      resolvedTickets: answered,
    };
  }
}

export const dbService = new DatabaseService();
