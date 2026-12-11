import {config} from '../server/config.js';
if(config.installationMode!=='ISOLATED_TEST')throw new Error('El seed ficticio solo se permite en ISOLATED_TEST. Use accounts:local para cuentas institucionales.');
/**
 * YachayBot UNSCH - Prisma Database Seeder
 * Populates PostgreSQL database with official initial data.
 */

import { db } from '../server/db/store.js';
import { prisma as defaultPrisma } from '../server/db/prisma.js';

export async function seedDatabase(prismaInstance?: any) {
  const prisma = prismaInstance || defaultPrisma;
  console.log('[Seed] Seeding PostgreSQL database with UNSCH records...');

  // 1. Áreas
  for (const area of db.areas) {
    await prisma.area.upsert({
      where: { id: area.id },
      update: {
        name: area.name,
        description: area.description,
        contactEmail: area.contactEmail,
        phone: area.phone,
        status: area.status,
        targetResponseHours: area.targetResponseHours,
      },
      create: {
        id: area.id,
        name: area.name,
        description: area.description,
        contactEmail: area.contactEmail,
        phone: area.phone,
        status: area.status,
        targetResponseHours: area.targetResponseHours,
      },
    });
  }

  // 2. Usuarios
  for (const user of db.users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        universityCode: user.universityCode,
        passwordHash: user.passwordHash,
        role: user.role,
        status: user.status,
        avatarUrl: user.avatarUrl,
      },
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        universityCode: user.universityCode,
        passwordHash: user.passwordHash,
        role: user.role,
        status: user.status,
        avatarUrl: user.avatarUrl,
      },
    });

    // Perfiles
    if (user.role === 'STUDENT') {
      const sp = db.getStudentProfile(user.id);
      if (sp) {
        await prisma.studentProfile.upsert({
          where: { userId: user.id },
          update: {
            faculty: sp.faculty,
            school: sp.school,
            academicCycle: sp.academicCycle,
            phone: sp.phone,
          },
          create: {
            userId: user.id,
            faculty: sp.faculty,
            school: sp.school,
            academicCycle: sp.academicCycle,
            phone: sp.phone,
          },
        });
      }
    } else if (user.role === 'STAFF') {
      const st = db.getStaffProfile(user.id);
      if (st) {
        await prisma.staffProfile.upsert({
          where: { userId: user.id },
          update: {
            areaId: st.areaId,
            position: st.position,
            phone: st.phone,
          },
          create: {
            userId: user.id,
            areaId: st.areaId,
            position: st.position,
            phone: st.phone,
          },
        });
      }
    }

    // Preferencias de notificación
    await prisma.notificationPreference.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        emailAlerts: true,
        inAppAlerts: true,
        ticketUpdates: true,
        academicNotices: true,
        systemBroadcasts: true,
      },
    });
  }

  // 3. Documentos y Versiones
  for (const doc of db.documents) {
    await prisma.document.upsert({
      where: { id: doc.id },
      update: {
        title: doc.title,
        category: doc.category as any,
        description: doc.description,
      },
      create: {
        id: doc.id,
        title: doc.title,
        category: doc.category as any,
        description: doc.description,
      },
    });
  }

  for (const ver of db.documentVersions) {
    await prisma.documentVersion.upsert({
      where: { id: ver.id },
      update: {
        version: ver.version,
        publicationDate: ver.publicationDate ? new Date(ver.publicationDate) : null,
        effectiveFrom: new Date(ver.effectiveFrom),
        status: ver.status as any,
        filePath: ver.filePath,
        fileName: ver.fileName,
        mimeType: ver.mimeType,
        fileSize: ver.fileSize,
        processingStatus: ver.processingStatus as any,
        pageCount: ver.pageCount,
        uploadedById: ver.uploadedById,
      },
      create: {
        id: ver.id,
        documentId: ver.documentId,
        version: ver.version,
        publicationDate: ver.publicationDate ? new Date(ver.publicationDate) : null,
        effectiveFrom: new Date(ver.effectiveFrom),
        status: ver.status as any,
        filePath: ver.filePath,
        fileName: ver.fileName,
        mimeType: ver.mimeType,
        fileSize: ver.fileSize,
        processingStatus: ver.processingStatus as any,
        pageCount: ver.pageCount,
        uploadedById: ver.uploadedById,
      },
    });
  }

  // 4. Chunks con embeddings
  for (const chunk of db.documentChunks) {
    const existing = await prisma.documentChunk.findUnique({
      where: { id: chunk.id },
    });
    if (!existing) {
      await prisma.documentChunk.create({
        data: {
          id: chunk.id,
          documentVersionId: chunk.documentVersionId,
          chunkIndex: chunk.chunkIndex,
          content: chunk.content,
          pageStart: chunk.pageStart,
          pageEnd: chunk.pageEnd,
          sectionTitle: chunk.sectionTitle,
          tokenCount: chunk.tokenCount,
        },
      });

      // Si el chunk tiene vector embedding, actualizar la columna vector(768) directamente
      if (chunk.embedding && chunk.embedding.length > 0) {
        const vecStr = '[' + chunk.embedding.join(',') + ']';
        try {
          await prisma.$executeRawUnsafe(
            `UPDATE "DocumentChunk" SET embedding = $1::vector WHERE id = $2`,
            vecStr,
            chunk.id
          );
        } catch (vErr) {
          // Ignore if pgvector casting differs slightly
        }
      }
    }
  }

  // 5. Trámites / Procedimientos
  for (const proc of db.procedures) {
    const p = await prisma.procedure.upsert({
      where: { slug: proc.slug },
      update: {
        name: proc.name,
        description: proc.description,
        category: proc.category,
        areaId: proc.areaId,
        modality: proc.modality,
        estimatedTime: proc.estimatedTime,
        cost: proc.cost,
        status: proc.status,
        sourceDocumentVersionId: proc.sourceDocumentVersionId,
        demoContent: proc.demoContent,
      },
      create: {
        id: proc.id,
        name: proc.name,
        slug: proc.slug,
        description: proc.description,
        category: proc.category,
        areaId: proc.areaId,
        modality: proc.modality,
        estimatedTime: proc.estimatedTime,
        cost: proc.cost,
        status: proc.status,
        sourceDocumentVersionId: proc.sourceDocumentVersionId,
        demoContent: proc.demoContent,
      },
    });

    // Requisitos y Pasos
    if (proc.requirements && proc.requirements.length > 0) {
      await prisma.procedureRequirement.deleteMany({ where: { procedureId: p.id } });
      for (let i = 0; i < proc.requirements.length; i++) {
        const reqItem = proc.requirements[i] as any;
        const textVal = typeof reqItem === 'string' ? reqItem : reqItem.text;
        const posVal = typeof reqItem === 'object' && reqItem.position ? reqItem.position : i + 1;
        await prisma.procedureRequirement.create({
          data: {
            procedureId: p.id,
            text: textVal,
            position: posVal,
          },
        });
      }
    }

    if (proc.steps && proc.steps.length > 0) {
      await prisma.procedureStep.deleteMany({ where: { procedureId: p.id } });
      for (let i = 0; i < proc.steps.length; i++) {
        const step = proc.steps[i] as any;
        await prisma.procedureStep.create({
          data: {
            procedureId: p.id,
            title: step.title || `Paso ${i + 1}`,
            description: step.description || '',
            position: step.stepNumber || step.position || i + 1,
          },
        });
      }
    }
  }

  // 6. FAQs
  for (const faq of db.faqs) {
    await prisma.fAQ.upsert({
      where: { id: faq.id },
      update: {
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        status: faq.status,
        sourceDocumentVersionId: faq.sourceDocumentVersionId,
      },
      create: {
        id: faq.id,
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        status: faq.status,
        sourceDocumentVersionId: faq.sourceDocumentVersionId,
      },
    });
  }

  // 7. Tickets
  for (const ticket of db.tickets) {
    await prisma.ticket.upsert({
      where: { code: ticket.code },
      update: {
        status: ticket.status as any,
        priority: ticket.priority as any,
        assignedToId: ticket.assignedToId,
      },
      create: {
        id: ticket.id,
        code: ticket.code,
        studentId: ticket.studentId,
        areaId: ticket.areaId,
        assignedToId: ticket.assignedToId,
        category: ticket.category,
        subject: ticket.subject,
        description: ticket.description,
        priority: ticket.priority as any,
        status: ticket.status as any,
        createdAt: new Date(ticket.createdAt),
        updatedAt: new Date(ticket.updatedAt),
      },
    });
  }

  for (const msg of db.ticketMessages) {
    const exists = await prisma.ticketMessage.findUnique({ where: { id: msg.id } });
    if (!exists) {
      await prisma.ticketMessage.create({
        data: {
          id: msg.id,
          ticketId: msg.ticketId,
          authorId: msg.authorId,
          message: msg.message,
          isInternal: msg.isInternal,
          createdAt: new Date(msg.createdAt),
        },
      });
    }
  }

  for (const ev of db.ticketEvents) {
    const exists = await prisma.ticketEvent.findUnique({ where: { id: ev.id } });
    if (!exists) {
      await prisma.ticketEvent.create({
        data: {
          id: ev.id,
          ticketId: ev.ticketId,
          actorId: ev.actorId,
          type: ev.type,
          description: ev.description,
          createdAt: new Date(ev.createdAt),
        },
      });
    }
  }

  // 8. Notificaciones
  for (const notif of db.notifications) {
    const exists = await prisma.notification.findUnique({ where: { id: notif.id } });
    if (!exists) {
      await prisma.notification.create({
        data: {
          id: notif.id,
          userId: notif.userId,
          type: notif.type,
          title: notif.title,
          message: notif.message,
          targetUrl: notif.targetUrl,
          readAt: (notif as any).read || notif.readAt ? new Date() : null,
          createdAt: new Date(notif.createdAt),
        },
      });
    }
  }

  // 9. Knowledge Gaps
  for (const gap of db.knowledgeGaps) {
    await prisma.knowledgeGap.upsert({
      where: { id: gap.id },
      update: {
        occurrences: gap.occurrences,
        status: gap.status,
      },
      create: {
        id: gap.id,
        normalizedQuestion: gap.normalizedQuestion,
        sampleQuestion: gap.sampleQuestion,
        category: gap.category,
        occurrences: gap.occurrences,
        status: gap.status,
        lastAskedAt: new Date(gap.lastAskedAt),
      },
    });
  }

  console.log('[Seed] Database successfully seeded with all initial data.');
}

// Auto-run when executed directly via CLI
if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  seedDatabase()
    .then(async () => {
      try {
        await defaultPrisma.$disconnect();
      } catch (e) {}
      setTimeout(() => process.exit(0), 100);
    })
    .catch((err) => {
      console.error('[Seed Error]', err);
      process.exit(1);
    });
}
