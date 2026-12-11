import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { NotificationItem } from '../../types';
import { Bell, CheckCircle2, Trash2, Clock, Check } from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: string, link?: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      if (link) {
        navigate(link);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAll = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Avisos y Notificaciones</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Actualizaciones sobre respuestas de tickets, trámites académicos y avisos normativos
          </p>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={handleMarkAll}
            id="mark-all-read-page-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-semibold self-start sm:self-auto transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Marcar todas como leídas</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-stone-400 font-medium">Cargando notificaciones...</div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-sm font-bold text-stone-800">Estás al día</h3>
          <p className="text-xs text-stone-500">No tienes notificaciones pendientes en este momento.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item.id}
              onClick={() => handleMarkAsRead(item.id, item.link)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                item.isRead
                  ? 'bg-white border-stone-200 text-stone-700'
                  : 'bg-amber-50/50 border-amber-300 text-stone-900 shadow-2xs'
              }`}
              id={`notification-item-${item.id}`}
            >
              <div
                className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                  item.isRead ? 'bg-stone-100 text-stone-500' : 'bg-amber-800 text-amber-100'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>

              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs sm:text-sm font-bold truncate">{item.title}</h3>
                  <span className="text-[10px] text-stone-400 shrink-0">
                    {new Date(item.createdAt).toLocaleDateString('es-PE', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">{item.content}</p>
              </div>

              {!item.isRead && <span className="w-2.5 h-2.5 rounded-full bg-amber-800 shrink-0 mt-2" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
