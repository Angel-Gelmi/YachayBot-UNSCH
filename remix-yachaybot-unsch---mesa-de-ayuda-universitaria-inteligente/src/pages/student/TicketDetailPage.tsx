import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Ticket, TicketMessage, TicketEvent } from '../../types';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  Clock,
  Send,
  CheckCircle2,
  Building,
  User,
  ShieldAlert,
  Loader2,
  Calendar,
} from 'lucide-react';

export const TicketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [events, setEvents] = useState<TicketEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyMessage, setReplyMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const loadTicketData = async () => {
    if (!id) return;
    try {
      const data = await api.getTicket(id);
      setTicket(data.ticket);
      setMessages(data.messages);
      setEvents(data.events);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTicketData();
  }, [id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !replyMessage.trim() || sending) return;

    setSending(true);
    try {
      const newMsg = await api.addTicketMessage(id, { message: replyMessage.trim() });
      setMessages((prev) => [...prev, newMsg]);
      setReplyMessage('');
      await loadTicketData();
    } catch (err: any) {
      alert(err.message || 'Error al enviar mensaje.');
    } finally {
      setSending(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!id) return;
    if (!confirm('¿Confirmas que tu solicitud fue atendida y deseas cerrar este ticket?')) return;

    setClosing(true);
    try {
      await api.updateTicketStatus(id, { status: 'CLOSED', comment: 'Cerrado conforme por el estudiante.' });
      await loadTicketData();
    } catch (err: any) {
      alert(err.message || 'Error al cerrar ticket.');
    } finally {
      setClosing(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-xs text-stone-400 font-medium flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-amber-800" />
        <p>Cargando detalle del ticket...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-stone-600 font-medium">Ticket no encontrado o sin acceso.</p>
        <Link to="/app/tickets" className="text-amber-800 text-xs font-bold underline">
          Volver a mis tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200">
      {/* Top back button */}
      <div>
        <Link
          to="/app/tickets"
          id="back-to-tickets-link"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a mis tickets</span>
        </Link>
      </div>

      {/* Ticket Header Card */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-extrabold text-stone-900 bg-stone-100 px-2.5 py-1 rounded border border-stone-300">
                {ticket.code}
              </span>
              <Badge variant="ticketStatus" value={ticket.status} />
              <Badge variant="priority" value={ticket.priority} />
            </div>
            <h1 className="text-lg lg:text-xl font-bold text-stone-900 leading-snug">{ticket.subject}</h1>
          </div>

          {ticket.status !== 'CLOSED' && (
            <button
              onClick={handleCloseTicket}
              disabled={closing}
              id="close-ticket-btn"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold self-start sm:self-auto transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{closing ? 'Cerrando...' : 'Marcar como Atendido / Cerrar'}</span>
            </button>
          )}
        </div>

        {/* Metadata info strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Área Destino</span>
            <span className="font-semibold text-stone-800 truncate block mt-0.5">{ticket.areaName}</span>
          </div>

          <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Fecha de Registro</span>
            <span className="font-semibold text-stone-800 truncate block mt-0.5">
              {new Date(ticket.createdAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })}
            </span>
          </div>

          <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Tiempo de Respuesta</span>
            <span className="font-semibold text-stone-800 truncate block mt-0.5">
              {ticket.targetResponseHours}h hábiles
            </span>
          </div>

          <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Personal Asignado</span>
            <span className="font-semibold text-stone-800 truncate block mt-0.5">
              {ticket.assignedToName || 'En asignación'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages Thread & Responses */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-stone-700">
          Historial de Mensajes y Respuestas Oficiales
        </h2>

        <div className="space-y-4">
          {messages.map((msg) => {
            const isStudent = msg.authorRole === 'STUDENT';

            return (
              <div
                key={msg.id}
                className={`p-4 rounded-2xl border ${
                  isStudent
                    ? 'bg-stone-50/70 border-stone-200 ml-4 sm:ml-12'
                    : 'bg-amber-50/60 border-amber-300 mr-4 sm:mr-12 shadow-xs'
                }`}
                id={`ticket-msg-${msg.id}`}
              >
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-stone-200/60 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900">{msg.authorName}</span>
                    <span
                      className={`text-[10px] px-2 py-0.2 rounded font-bold uppercase ${
                        isStudent ? 'bg-stone-200 text-stone-700' : 'bg-amber-200 text-amber-950'
                      }`}
                    >
                      {isStudent ? 'Estudiante' : 'Atención Oficial UNSCH'}
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-400">
                    {new Date(msg.createdAt).toLocaleDateString('es-PE', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-800 whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </p>
              </div>
            );
          })}
        </div>

        {/* Reply Box (if not closed) */}
        {ticket.status !== 'CLOSED' ? (
          <form onSubmit={handleSendMessage} className="pt-4 border-t border-stone-200 space-y-3">
            <label className="block text-xs font-semibold text-stone-700" htmlFor="reply-ticket-input">
              Enviar mensaje de seguimiento o adjuntar información adicional
            </label>
            <textarea
              id="reply-ticket-input"
              rows={3}
              placeholder="Escribe tu mensaje para el personal responsable..."
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!replyMessage.trim() || sending}
                id="ticket-reply-send-btn"
                className="px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs disabled:opacity-40"
              >
                <span>{sending ? 'Enviando...' : 'Enviar Mensaje'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-stone-100 text-stone-600 text-xs text-center font-medium">
            Este ticket se encuentra cerrado. Si requieres nueva atención, por favor abre un nuevo ticket.
          </div>
        )}
      </div>

      {/* Audit & Timeline Events */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Línea de Tiempo del Ticket</h3>
        <div className="space-y-2">
          {events.map((evt) => (
            <div key={evt.id} className="flex items-start gap-3 text-xs text-stone-600">
              <span className="w-2 h-2 rounded-full bg-amber-700 shrink-0 mt-1.5" />
              <div className="flex-1">
                <span className="font-semibold text-stone-800">{evt.description}</span>
                <span className="text-[10px] text-stone-400 ml-2">
                  {new Date(evt.createdAt).toLocaleString('es-PE', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
