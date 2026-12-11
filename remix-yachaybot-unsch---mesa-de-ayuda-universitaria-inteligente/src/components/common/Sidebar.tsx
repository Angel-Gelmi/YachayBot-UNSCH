import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UNSCHLogo } from './UNSCHLogo';
import {
  MessageSquare,
  LayoutDashboard,
  Ticket,
  FileText,
  HelpCircle,
  FolderKanban,
  BookOpen,
  Bell,
  User,
  Users,
  Building2,
  BarChart3,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  Inbox,
  Clock,
  CheckCircle2,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { role, user, profile } = useAuth();
  const location = useLocation();

  const studentNavItems: NavItem[] = [
    { label: 'Inicio', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'Consultar a YachayBot', path: '/app/chat', icon: Sparkles, highlight: true },
    { label: 'Mis consultas', path: '/app/consultas', icon: MessageSquare },
  ];
  const adminNavItems: NavItem[] = [
    { label: 'Documentos', path: '/admin/documentos', icon: Layers },
    { label: 'Usuarios', path: '/admin/usuarios', icon: Users },
    { label: 'Consultar a YachayBot', path: '/app/chat', icon: Sparkles },
  ];
  const isAdminPortal=role==='ADMIN'&&location.pathname.startsWith('/admin');
  const currentItems=isAdminPortal?adminNavItems:studentNavItems;
  if(role==='ADMIN'&&!isAdminPortal) currentItems.push({label:'Administrar documentos',path:'/admin/documentos',icon:Layers});

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-stone-900/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-stone-900 text-stone-100 flex flex-col justify-between border-r border-stone-800 transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header */}
        <div className="p-5 border-b border-stone-800/80">
          <UNSCHLogo />
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
            {isAdminPortal ? 'Administración' : 'Consultas UNSCH'}
          </div>

          {currentItems.map((item) => {
            const Icon = item.icon;
            const basePath = item.path.split('?')[0];
            const isActive =
              location.pathname === basePath ||
              (basePath !== '/app/dashboard' &&
                basePath !== '/staff/dashboard' &&
                basePath !== '/admin/dashboard' &&
                location.pathname.startsWith(basePath));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-amber-800/90 text-amber-50 shadow-xs shadow-amber-950 font-semibold'
                    : item.highlight
                    ? 'text-amber-300 hover:bg-stone-800/80 hover:text-amber-200'
                    : 'text-stone-300 hover:bg-stone-800/80 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-amber-300'
                      : item.highlight
                      ? 'text-amber-400'
                      : 'text-stone-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="ml-auto text-[9px] font-extrabold uppercase bg-amber-900/60 text-amber-300 px-1.5 py-0.5 rounded border border-amber-700/50">
                    AI
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Bottom Profile Summary Banner */}
        <div className="p-4 border-t border-stone-800/80 bg-stone-950/40">
          <div className="bg-stone-800/60 rounded-xl p-3 border border-stone-700/50 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                {role === 'ADMIN' ? 'Administrador' : 'Consultante'}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-xs font-semibold text-stone-100 truncate">{user?.name}</p>
            <p className="text-[11px] text-stone-400 truncate">
              {role === 'STUDENT' && (profile as any)?.school
                ? (profile as any).school
                : role === 'STAFF' && (profile as any)?.areaName
                ? (profile as any).areaName
                : user?.email}
            </p>
          </div>
          <div className="text-[10px] text-stone-400 text-center mt-2.5 font-medium">
            Universidad Nacional de San Cristóbal de Huamanga · 1677
          </div>
        </div>
      </aside>
    </>
  );
};
