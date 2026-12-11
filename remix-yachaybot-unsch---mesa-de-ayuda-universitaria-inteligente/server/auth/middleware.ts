import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { Role } from '../types.js';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  universityCode: string;
  role: Role;
  status: string;
  avatarUrl: string | null;
  studentProfile?: any;
  staffProfile?: any;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Creates a persistent session in PostgreSQL for the given user ID.
 */
export async function createSession(userId: string): Promise<string> {
  const token = `yachay_sess_${crypto.randomBytes(32).toString('hex')}`;
  const sessionTokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  await prisma.session.create({
    data: {
      sessionTokenHash,
      userId,
      expiresAt,
    },
  });

  return token;
}

/**
 * Destroys a session in PostgreSQL.
 */
export async function destroySession(token: string): Promise<void> {
  try {
    const sessionTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    await prisma.session.deleteMany({
      where: { sessionTokenHash },
    });
  } catch (err) {
    console.warn('[Auth] Error destroying session:', err);
  }
}

/**
 * Validates a session token against PostgreSQL and returns the authenticated user.
 */
export async function getSessionUser(token?: string): Promise<AuthenticatedUser | null> {
  if (!token || token === 'LOGGED_OUT') return null;

  try {
    const sessionTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const session = await prisma.session.findUnique({
      where: { sessionTokenHash },
      include: {
        user: {
          include: {
            studentProfile: true,
            staffProfile: {
              include: {
                area: true,
              },
            },
          },
        },
      },
    });

    if (!session) return null;

    if (new Date(session.expiresAt) < new Date()) {
      // Expired session - remove
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    if (session.user.status !== 'ACTIVE') {
      return null;
    }

    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      universityCode: session.user.universityCode,
      role: session.user.role as Role,
      status: session.user.status,
      avatarUrl: session.user.avatarUrl,
      studentProfile: session.user.studentProfile || undefined,
      staffProfile: session.user.staffProfile || undefined,
    };
  } catch (err) {
    console.error('[Auth] Error querying session user:', err);
    return null;
  }
}

/**
 * Express middleware to authenticate requests via Cookie or Bearer token.
 */
export async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token =
      (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : null) ||
      req.cookies?.yachay_session;

    if (token && token !== 'LOGGED_OUT') {
      const user = await getSessionUser(token);
      if (user) {
        req.user = user;
      }
    }
  } catch (err) {
    console.warn('[Auth Middleware Warning]', err);
  } finally {
    next();
  }
}

/**
 * Enforces that a valid authenticated session exists.
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Sesión no iniciada o token inválido/expirado. Por favor ingresa al sistema.',
      },
    });
  }
  next();
}

/**
 * Enforces that the authenticated user possesses one of the allowed roles.
 */
export function requireRole(allowedRoles: Role | Role[] | string | string[]) {
  const roles = (Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]) as string[];
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Debes iniciar sesión para realizar esta acción.',
        },
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Acceso denegado. Se requiere uno de los siguientes roles: [${roles.join(', ')}]. Tu rol actual es: ${req.user.role}.`,
        },
      });
    }

    next();
  };
}

/** Browser cookie mutations require same origin. Bearer clients do not rely on cookies. */
export function verifyOrigin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
 if (!['GET','HEAD','OPTIONS'].includes(req.method) && req.cookies?.yachay_session && !req.headers.authorization) {
   const origin = req.headers.origin;
   if (!origin || origin !== req.protocol + '://' + req.get('host')) {
     res.status(403).json({success:false,error:{code:'CSRF_ORIGIN',message:'Origen de solicitud no autorizado.'}}); return;
   }
 }
 next();
}

/** Shared resource policy, evaluated from the current session on each request. */
export function canAccessCase(user: AuthenticatedUser, ticket: {studentId:string;areaId:string|null;assignedToId:string|null}) {
 return user.role==='ADMIN'||(user.role==='STUDENT'?ticket.studentId===user.id:ticket.assignedToId===user.id||Boolean(user.staffProfile?.areaId&&ticket.areaId===user.staffProfile.areaId));
}
export function safePublicValue(value:any):any {
 if(Array.isArray(value))return value.map(safePublicValue);
 if(value instanceof Date)return value;
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([k])=>!['passwordHash','sessionTokenHash','resetTokenHash'].includes(k)).map(([k,v])=>[k,safePublicValue(v)]));
 return value;
}

export async function canReadConversation(user:AuthenticatedUser,conversationId:string){
 const conversation=await prisma.conversation.findUnique({where:{id:conversationId}});
 if(!conversation)return false;
 if(user.role==='ADMIN'||conversation.userId===user.id)return true;
 if(user.role!=='STAFF')return false;
 const cases=await prisma.ticket.findMany({where:{sourceConversationId:conversationId}});
 return cases.some(t=>canAccessCase(user,t));
}
