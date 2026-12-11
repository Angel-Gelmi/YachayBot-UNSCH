import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, ExternalLink, Ticket, MessageSquare, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { NotificationItem } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const NotificationPopover: React.FC = () => {
  const { unreadNotifications, decrementUnreadNotifications } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (e) {
      console.error('Error fetching notifications:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    if (!isOpen) {
      loadNotifications();
    }
    setIsOpen(!isOpen);
  };

  const handleItemClick = async (notif: NotificationItem) => {
    if (!notif.readAt) {
      try {
        await api.markNotificationRead(notif.id);
        decrementUnreadNotifications();
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, readAt: new Date().toISOString() } : n))
        );
      } catch (err) {
        console.error(err);
      }
    }
    setIsOpen(false);
    if (notif.targetUrl) {
      navigate(notif.targetUrl);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, readAt: new Date().toISOString() })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative" ref={popoverRef} id="notification-popover-container">
      <button
        onClick={handleToggle}
        id="notification-bell-btn"
        className="relative p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors"
        aria-label="Ver notificaciones"
      >
        <Bell className="w-5 h-5" />
        {unreadNotifications > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-xs animate-pulse">
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          id="notification-popover-dropdown"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-stone-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 bg-stone-50/70">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-700">Notificaciones</span>
            {notifications.some((n) => !n.readAt) && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] font-medium text-amber-800 hover:text-amber-950 flex items-center gap-1 hover:underline"
                id="notif-mark-all-read-btn"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Marcar leídas
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
            {loading ? (
              <div className="p-6 text-center text-xs text-stone-500 font-medium">Cargando avisos...</div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-stone-500">No tienes notificaciones pendientes.</div>
            ) : (
              notifications.slice(0, 8).map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleItemClick(notif)}
                  className={`p-3.5 hover:bg-stone-50 transition-colors cursor-pointer flex items-start gap-3 ${
                    !notif.readAt ? 'bg-amber-50/40' : ''
                  }`}
                  id={`notif-item-${notif.id}`}
                >
                  <div className="shrink-0 p-2 rounded-lg bg-stone-100 text-stone-600 mt-0.5">
                    {notif.type.includes('TICKET') ? (
                      <Ticket className="w-4 h-4 text-amber-800" />
                    ) : (
                      <MessageSquare className="w-4 h-4 text-sky-700" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h5 className={`text-xs font-semibold truncate ${!notif.readAt ? 'text-stone-900' : 'text-stone-700'}`}>
                        {notif.title}
                      </h5>
                      {!notif.readAt && (
                        <span className="w-2 h-2 rounded-full bg-amber-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 line-clamp-2 mt-0.5">{notif.message}</p>
                    <span className="text-[10px] text-stone-400 mt-1 block">
                      {new Date(notif.createdAt).toLocaleDateString('es-PE', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
