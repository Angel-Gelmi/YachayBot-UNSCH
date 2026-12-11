import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Sparkles, MessageSquare } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { role } = useAuth();
  const location = useLocation();

  if (role !== 'STUDENT') return null;

  const tabs = [
    { label: 'Inicio', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'YachayBot', path: '/app/chat', icon: Sparkles, highlight: true },
    { label: 'Consultas', path: '/app/consultas', icon: MessageSquare },
  ];

  return (
    <nav
      id="mobile-bottom-nav"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 px-3 py-1 flex items-center justify-around shadow-lg"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = location.pathname.startsWith(tab.path);

        return (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
              tab.highlight
                ? 'text-amber-800 font-bold scale-105'
                : isActive
                ? 'text-amber-900 font-bold'
                : 'text-stone-500 font-medium'
            }`}
          >
            <div
              className={`p-1 rounded-lg ${
                tab.highlight
                  ? 'bg-amber-100 text-amber-900'
                  : isActive
                  ? 'bg-stone-100 text-amber-800'
                  : ''
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5">{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
