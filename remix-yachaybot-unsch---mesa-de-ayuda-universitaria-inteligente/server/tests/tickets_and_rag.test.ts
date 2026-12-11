import {provisionAccounts} from './fixtures/acceptance.js';
import {preparedFut} from './fixtures/source.js';
import { describe, it, expect, beforeAll } from 'vitest';
import { prisma, initDatabase } from '../db/prisma.js';
import { dbService } from '../db/service.js';
import { ragRepository } from '../rag/repository.js';
import { searchDocumentChunks } from '../rag/engine.js';

describe('2. Tickets, Persistence & RAG Engine Layer', () => {
  beforeAll(async () => {
    await initDatabase();await provisionAccounts('IsolatedAccounts2026!');
    const admin=await prisma.user.findFirstOrThrow({where:{role:'ADMIN'}});await preparedFut(admin.id);
  },240000);

  it('persists tickets with sequential codes, PENDING status and audit events in PostgreSQL', async () => {
    const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
    const area = await prisma.area.findFirst();

    expect(student).not.toBeNull();
    expect(area).not.toBeNull();

    // Create a real ticket
    const ticket = await dbService.createTicket({
      studentId: student!.id,
      areaId: area!.id,
      category: 'MATRICULA',
      subject: 'Problema con rectificación de matrícula 2026-I',
      description: 'El sistema no me permite matricular la asignatura de Estadística.',
      priority: 'HIGH',
    });

    expect(ticket.id).toBeDefined();
    expect(ticket.code).toMatch(/^TK-2026-\d{4}$/);
    expect(ticket.status).toBe('PENDING');

    // Check that event was persisted in PostgreSQL
    const events = await prisma.ticketEvent.findMany({
      where: { ticketId: ticket.id },
    });
    expect(events.length).toBeGreaterThanOrEqual(1);
    expect(events[0].type).toBe('CREATED');

    // Add a message
    const message = await dbService.addTicketMessage({
      ticketId: ticket.id,
      authorId: student!.id,
      message: 'Adjunto constancia de notas para verificar pre-requisitos.',
    });
    expect(message.id).toBeDefined();
    expect(message.ticketId).toBe(ticket.id);

    // Update status to ANSWERED
    const updated = await dbService.updateTicketStatus(
      ticket.id,
      'ANSWERED',
      student!.id,
      'Se atendió la consulta y se habilitó la matrícula.'
    );
    expect(updated.status).toBe('ANSWERED');
    expect(updated.resolvedAt).not.toBeNull();

    // Verify change in DB
    const persistedTicket = await prisma.ticket.findUnique({
      where: { id: ticket.id },
      include: { messages: true, events: true },
    });
    expect(persistedTicket?.status).toBe('ANSWERED');
    expect(persistedTicket?.messages.length).toBe(1);
    expect(persistedTicket?.events.length).toBe(2);
  });

  it('performs hybrid search over PostgreSQL document chunks', async () => {
    // Check if chunks exist in database
    const chunkCount = await prisma.documentChunk.count();
    expect(chunkCount).toBeGreaterThan(0);

    // Query for "matricula"
    const results = await ragRepository.searchSimilarChunks({
      query: 'fotografías tamaño pasaporte FUT de bachiller',
      limit: 5,
      minScore: 0.1,
    });

    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].chunk.content).toBeDefined();
    expect(results[0].score).toBeGreaterThan(0);
  });

  it('calculates real database analytics without hardcoded mocks', async () => {
    const analytics = await dbService.getAdminAnalytics();

    expect(analytics.tickets.total).toBeGreaterThan(0);
    expect(typeof analytics.tickets.pending).toBe('number');
    expect(typeof analytics.tickets.answered).toBe('number');
    expect(typeof analytics.tickets.closed).toBe('number');
    expect(typeof analytics.tickets.avgResolutionHours).toBe('number');
    expect(analytics.documents.total).toBeGreaterThan(0);
    expect(analytics.users.total).toBeGreaterThan(0);
    expect(Array.isArray(analytics.tickets.byArea)).toBe(true);
  });
});
