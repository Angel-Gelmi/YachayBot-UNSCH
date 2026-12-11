import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../../db/prisma.js';

export async function provisionAccounts(password: string) {
  const passwordHash = await bcrypt.hash(password, 12);
  const areas = [];
  for (const key of ['grados', 'academica']) {
    const id = 'local-' + key;
    areas.push(await prisma.area.upsert({ where: { id }, update: {}, create: { id, name: key === 'grados' ? 'Grados y títulos' : 'Gestión académica', contactEmail: key + '@local.invalid' } }));
  }
  for (const [name, role, index] of [['administrador', 'ADMIN', 0], ['administrador2', 'ADMIN', 0], ['estudiante', 'STUDENT', 0], ['estudiante2', 'STUDENT', 0], ['personal', 'STAFF', 0], ['personal2', 'STAFF', 1]] as const) {
    const user = await prisma.user.upsert({ where: { email: name + '@yachay.local' }, update: {},
      create: { name: name[0].toUpperCase() + name.slice(1), email: name + '@yachay.local', universityCode: 'LOCAL-' + name, passwordHash, role } });
    if (role === 'STAFF') await prisma.staffProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id, areaId: areas[index].id, position: 'Atención' } });
    if (role === 'STUDENT') await prisma.studentProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id, faculty: 'Instalación local', school: 'Pruebas de aceptación', academicCycle: '2026-II' } });
  }
}
export const runId = 'yachay_test_' + crypto.randomUUID().replaceAll('-', '');

