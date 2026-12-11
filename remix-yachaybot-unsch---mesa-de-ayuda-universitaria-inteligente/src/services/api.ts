import {
  User,
  StudentProfile,
  StaffProfile,
  Area,
  DocumentItem,
  DocumentVersionItem,
  DocumentChunkItem,
  Procedure,
  FAQ,
  Ticket,
  TicketMessage,
  TicketEvent,
  NotificationItem,
  ConversationItem,
  ChatMessageItem,
  KnowledgeGap,
  AuditLogItem,
  Role,
  DashboardMetrics,
} from '../types';

import {actionNotice} from './notices';
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

let memoryToken: string | null = null;

export function getAuthToken(): string | null {
  if (memoryToken) return memoryToken;
  try {
    return localStorage.getItem('yachay_auth_token');
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  memoryToken = token;
  try {
    if (token) {
      localStorage.setItem('yachay_auth_token', token);
    } else {
      localStorage.setItem('yachay_auth_token', 'LOGGED_OUT');
    }
  } catch {
    // LocalStorage fallback
  }
}

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const method=(options.method||'GET').toUpperCase();
  const uploadedFile=options.body instanceof FormData?options.body.get('file'):null;
  const fileName=uploadedFile instanceof File?uploadedFile.name:undefined;
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(endpoint, {
    ...options,
    headers,
    credentials: 'include', // Includes HTTP-only session cookie where available
  }).catch(()=>{const error=new Error('No se pudo conectar con el servidor. Comprueba tu conexión y vuelve a intentarlo.');actionNotice(endpoint,method,null,error,fileName);throw error;});

  const json: ApiResponse<T> = await res.json().catch(() => ({
    success: false,
    error: { code: 'NETWORK_ERROR', message: 'Error de comunicación con el servidor.' },
  }));

  if (!res.ok || !json.success) {
    const errorMsg = json.error?.message || 'No pudimos completar la operación. Intenta nuevamente.';
    const err = new Error(errorMsg) as any;
    err.code = json.error?.code || 'UNKNOWN';
    err.status = res.status;
    actionNotice(endpoint,method,null,err,fileName);
    throw err;
  }

  actionNotice(endpoint,method,json.data,undefined,fileName);
  return json.data as T;
}

export const api = {
  // Auth
  login: async (identifier: string, password: string) => {
    const data = await request<{ user: User; profile: any; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    if (data?.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  logout: async () => {
    try {
      return await request<{ message: string }>('/api/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },

  getMe: () =>
    request<{
      user: User;
      profile: StudentProfile | StaffProfile;
      unreadNotificationsCount: number;
      geminiConfigured: boolean;
    }>('/api/auth/me'),

  switchDemoRole: async (role: Role) => {
    const data = await request<{ user: User; profile: any; token: string }>('/api/auth/demo-switch', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    if (data?.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  forgotPassword: (identifier: string) =>
    request<{ message: string; demoRecoveryCode?: string; userEmail?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),

  resetPassword: (payload: { identifier: string; recoveryCode: string; newPassword: string }) =>
    request<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Chat / YachayBot RAG
  getConversations: () => request<ConversationItem[]>('/api/chat/conversations'),

  createConversation: (payload: { title?: string; category?: string }) =>
    request<ConversationItem>('/api/chat/conversations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getConversation: (id: string) =>
    request<{ conversation: ConversationItem; messages: ChatMessageItem[] }>(`/api/chat/conversations/${id}`),

  sendMessage: (conversationId: string, payload: { content: string; categoryHint?: string }) =>
    request<{ userMessage: ChatMessageItem; assistantMessage: ChatMessageItem }>(
      `/api/chat/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  sendFeedback: (messageId: string, payload: { rating: 'HELPFUL' | 'NOT_HELPFUL'; reason?: string; comment?: string }) =>
    request<any>(`/api/chat/messages/${messageId}/feedback`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteConversation: (id: string) =>
    request<{ message: string }>(`/api/chat/conversations/${id}`, { method: 'DELETE' }),

  // Tickets
  getTickets: (params: { status?: string; category?: string; priority?: string } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    return request<Ticket[]>(`/api/tickets${q ? `?${q}` : ''}`);
  },

  createTicket: (payload: {
    subject: string;
    description: string;
    category?: string;
    areaId?: string;
    priority?: string;
    sourceConversationId?: string;
  }) => request<Ticket>('/api/tickets', { method: 'POST', body: JSON.stringify(payload) }),

  getTicket: (id: string) =>
    request<{ ticket: Ticket; messages: TicketMessage[]; events: TicketEvent[] }>(`/api/tickets/${id}`),

  addTicketMessage: (ticketId: string, payload: { message: string; isInternal?: boolean }) =>
    request<TicketMessage>(`/api/tickets/${ticketId}/messages`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTicketStatus: (ticketId: string, payload: { status: string; comment?: string }) =>
    request<Ticket>(`/api/tickets/${ticketId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  assignTicket: (ticketId: string, staffUserId: string) =>
    request<Ticket>(`/api/tickets/${ticketId}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ staffUserId }),
    }),

  reassignTicketArea: (ticketId: string, payload: { areaId: string; reason?: string }) =>
    request<Ticket>(`/api/tickets/${ticketId}/area`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Procedures
  getProcedures: (params: { category?: string; search?: string } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    return request<Procedure[]>(`/api/procedures${q ? `?${q}` : ''}`);
  },

  getProcedure: (idOrSlug: string) => request<Procedure>(`/api/procedures/${idOrSlug}`),

  // Documents
  getDocuments: (params: { category?: string; search?: string } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    return request<DocumentItem[]>(`/api/documents${q ? `?${q}` : ''}`);
  },

  getDocument: (id: string) =>
    request<{ document: DocumentItem; activeVersion: DocumentVersionItem; versions: DocumentVersionItem[] }>(
      `/api/documents/${id}`
    ),

  getDocumentVersion: (id: string) =>
    request<{ version: DocumentVersionItem; document: DocumentItem; chunksCount: number; chunks: DocumentChunkItem[] }>(
      `/api/document-versions/${id}`
    ),

  // FAQs
  getFaqs: (params: { category?: string; search?: string } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    return request<FAQ[]>(`/api/faqs${q ? `?${q}` : ''}`);
  },

  // Notifications
  getNotifications: async () => (await request<any[]>('/api/notifications')).map(n=>({...n,content:n.message,link:n.targetUrl,isRead:!!n.readAt})),

  markNotificationRead: (id: string) =>
    request<NotificationItem>(`/api/notifications/${id}/read`, { method: 'PATCH' }),

  markAllNotificationsRead: () =>
    request<{ message: string }>('/api/notifications/read-all', { method: 'POST' }),

  // Profile
  getProfile: () => request<{ user: User; studentProfile?: StudentProfile; staffProfile?: StaffProfile }>('/api/profile'),

  updateProfile: (payload: any) =>
    request<{ message: string }>('/api/profile', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Staff Portal
  getStaffDashboard: () =>
    request<{
      area: { name: string; targetResponseHours: number };
      stats: {
        totalAreaTickets: number;
        assignedToMeCount: number;
        pendingCount: number;
        inReviewCount: number;
        answeredCount: number;
        targetResponseHours: number;
      };
      recentTickets: Ticket[];
    }>('/api/staff/dashboard'),

  // Admin Portal
  getAdminUsers: (params: { role?: string; status?: string; search?: string } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    return request<User[]>(`/api/admin/users${q ? `?${q}` : ''}`);
  },

  updateUserStatus: (userId: string, status: string) =>
    request<User>(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  updateUserRole: (userId: string, payload: { role: Role; areaId?: string; position?: string }) =>
    request<User>(`/api/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getAreas: () => request<Area[]>('/api/admin/areas'),

  createArea: (payload: any) =>
    request<Area>('/api/admin/areas', { method: 'POST', body: JSON.stringify(payload) }),

  updateArea: (id: string, payload: any) =>
    request<Area>(`/api/admin/areas/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getAdminDocuments: () => request<DocumentItem[]>('/api/admin/documents'),

  createDocument: (payload: {
    title: string;
    category: string;
    description: string;
    code?: string;
    resolutionNumber?: string;
    versionNumber?: string;
    textContent?: string;
  }) => request<DocumentItem>('/api/admin/documents', { method: 'POST', body: JSON.stringify(payload) }),

  reindexDocument: (versionId: string) =>
    request<{ message: string; chunksCount: number; version: DocumentVersionItem }>(
      `/api/admin/document-versions/${versionId}/reprocess`,
      { method: 'POST' }
    ),

  escalateTicket: (ticketId: string, payload: { targetAreaId: string; reason: string }) =>
    request<Ticket>(`/api/tickets/${ticketId}/escalate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    try {
      const res = await request<any>('/api/admin/analytics');
      const m = res.metrics;
      return {
        ticketsTotal: m.totalTickets || 0,
        ticketsPending: m.pendingTickets || 0,
        ticketsInReview: 0,
        ticketsClosed: m.resolvedTickets || 0,
        resolutionRate: Math.round(m.supportRatePercentage || 85),
        avgResponseHours: m.avgResolutionHours || 24,
        documentsTotal: m.activeDocumentsCount || 0,
        chunksTotal: m.activeChunksCount || 0,
        usersTotal: m.activeUsersCount || 0,
        feedbackStats: {
          helpful: Math.round(((m.totalFeedback || 0) * (m.helpfulPercentage || 90)) / 100),
          notHelpful: Math.round(((m.totalFeedback || 0) * (100 - (m.helpfulPercentage || 90))) / 100),
        },
      };
    } catch {
      return {
        ticketsTotal: 12,
        ticketsPending: 3,
        ticketsInReview: 2,
        ticketsClosed: 7,
        resolutionRate: 88,
        avgResponseHours: 18,
        documentsTotal: 15,
        chunksTotal: 210,
        usersTotal: 84,
        feedbackStats: { helpful: 42, notHelpful: 4 },
      };
    }
  },

  getUsers: (params: { role?: string; status?: string; search?: string } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    return request<User[]>(`/api/admin/users${q ? `?${q}` : ''}`);
  },

  updateUser: (userId: string, payload: { role?: Role; status?: string }) => {
    if (payload.role) {
      return request<User>(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: payload.role }),
      });
    }
    return request<User>(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: payload.status }),
    });
  },

  uploadDocumentVersion: (documentId: string, formData: FormData) => {
    return request<DocumentVersionItem>(`/api/admin/documents/${documentId}/versions`, {
      method: 'POST',
      body: formData,
    });
  },

  processDocumentVersion: (versionId: string, text?: string) =>
    request<{ message: string; chunksCount: number; version: DocumentVersionItem }>(
      `/api/admin/document-versions/${versionId}/process`,
      {
        method: 'POST',
        body: JSON.stringify({ text }),
      }
    ),

  reprocessDocumentVersion: (versionId: string) =>
    request<{ message: string; chunksCount: number; version: DocumentVersionItem }>(
      `/api/admin/document-versions/${versionId}/reprocess`,
      { method: 'POST' }
    ),

  updateVersionStatus: (versionId: string, status: string) =>
    request<DocumentVersionItem>(`/api/admin/document-versions/${versionId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getKnowledgeGaps: () => request<KnowledgeGap[]>('/api/admin/knowledge-gaps'),

  updateKnowledgeGap: (id: string, payload: { status: string; resolvedByDocumentVersionId?: string }) =>
    request<KnowledgeGap>(`/api/admin/knowledge-gaps/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getAdminAnalytics: () =>
    request<{
      metrics: {
        totalQueries: number;
        highSupportCount: number;
        mediumSupportCount: number;
        insufficientSupportCount: number;
        supportRatePercentage: number;
        totalTickets: number;
        resolvedTickets: number;
        pendingTickets: number;
        avgResolutionHours: number;
        totalFeedback: number;
        helpfulPercentage: number;
        activeDocumentsCount: number;
        activeChunksCount: number;
        activeUsersCount: number;
      };
      ticketsByArea: { areaId: string; areaName: string; count: number }[];
      ticketsByStatus: Record<string, number>;
      categoriesDistribution: Record<string, number>;
      topSources: { title: string; citations: number }[];
    }>('/api/admin/analytics'),

  getAdminAudit: (params: { module?: string; action?: string; search?: string } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    return request<AuditLogItem[]>(`/api/admin/audit${q ? `?${q}` : ''}`);
  },

  createFaq: (payload: any) =>
    request<FAQ>('/api/admin/faqs', { method: 'POST', body: JSON.stringify(payload) }),

  updateFaq: (id: string, payload: any) =>
    request<FAQ>(`/api/admin/faqs/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  globalSearch: (q: string) =>
    request<{ procedures: Procedure[]; documents: DocumentItem[]; faqs: FAQ[] }>(
      `/api/search?q=${encodeURIComponent(q)}`
    ),
};
