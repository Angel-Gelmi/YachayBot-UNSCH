import {LegacyCaseRedirect} from './pages/student/LegacyCaseRedirect';
import { DocumentPreparationPage } from './pages/admin/DocumentPreparationPage';
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { StudentLayout } from './layouts/StudentLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RecoveryPage } from './pages/auth/RecoveryPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { YachayBotChatPage } from './pages/student/YachayBotChatPage';
import { MyQueriesPage } from './pages/student/MyQueriesPage';

// Staff Pages

// Admin Pages
import { AdminDocumentsPage } from './pages/admin/AdminDocumentsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

// Route guards
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles,
}) => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 text-stone-500 text-xs">
        Cargando credenciales institucionales...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If not allowed for this role, redirect to appropriate home
    if (role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;

    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
};

// Keep the administrator shell when opening the shared chat and history.
const QueryLayout = () => {
  const { role } = useAuth();
  return role === 'ADMIN' ? <AdminLayout /> : <StudentLayout />;
};
const QueryHome = () => {
  const { role } = useAuth();
  return role === 'ADMIN' ? <Navigate to="/app/chat" replace /> : <StudentDashboard />;
};

const RootRedirect: React.FC = () => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 text-stone-500 text-xs">
        Iniciando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;

  return <Navigate to="/app/dashboard" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Root redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Public Auth Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/recuperar-acceso" element={<RecoveryPage />} />
          </Route>

          {/* Student Portal Routes */}
          <Route
            path="/app"
            element={
              <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN', 'STAFF']}>
                <QueryLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<QueryHome />} />
            <Route path="chat" element={<YachayBotChatPage />} />
            <Route path="consultas" element={<MyQueriesPage />} />
            <Route path="tramites" element={<Navigate to="/app/chat" replace />} />
            <Route path="tramites/:slug" element={<Navigate to="/app/chat" replace />} />
            <Route path="tickets" element={<Navigate to="/app/consultas" replace />} />
            <Route path="tickets/:id" element={<LegacyCaseRedirect />} />
            <Route path="documentos" element={<Navigate to="/app/chat" replace />} />
            <Route path="faq" element={<Navigate to="/app/chat" replace />} />
            <Route path="notificaciones" element={<Navigate to="/app/chat" replace />} />
            <Route path="perfil" element={<Navigate to="/app/chat" replace />} />
          </Route>

          {/* CR-003: old staff links lead to document queries; no office workflow. */}
          <Route path="/staff/*" element={<Navigate to="/app/chat" replace />} />

          {/* Admin Management Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Navigate to="/admin/documentos" replace />} />
            <Route path="documentos" element={<AdminDocumentsPage />} />
            <Route path="documentos/:versionId" element={<DocumentPreparationPage />} />
            <Route path="usuarios" element={<AdminUsersPage />} />
            <Route path="tickets" element={<Navigate to="/admin/documentos" replace />} />
            <Route path="tickets/:id" element={<LegacyCaseRedirect />} />
          </Route>

          <Route path="/student/tickets/:id" element={<ProtectedRoute allowedRoles={['STUDENT']}><LegacyCaseRedirect /></ProtectedRoute>} />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
