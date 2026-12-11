import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Ticket, DashboardMetrics } from '../../types';
import { Badge } from '../../components/common/Badge';
import {
  Inbox,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  UserCheck,
  Building,
  ArrowRight,
} from 'lucide-react';

export const StaffDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getDashboardMetrics(), api.getTickets()])
      .then(([m, tkts]) => {
        setMetrics(m);
        setRecentTickets(tkts.slice(0, 6));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Bandeja de Mesa de Ayuda · Personal UNSCH</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Gestión de solicitudes, derivaciones y respuestas normativas a estudiantes
          </p>
        </div>

        <button
          onClick={() => navigate('/staff/inbox')}
          id="staff-open-full-inbox-btn"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold transition-all shadow-xs"
        >
          <span>Bandeja de Entrada General</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Tickets Totales</span>
            <Inbox className="w-4 h-4 text-stone-400" />
          </div>
          <p className="text-2xl font-black text-stone-900">{metrics?.ticketsTotal ?? '—'}</p>
          <span className="text-[10px] text-stone-500 block">Registrados en la plataforma</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">Pendientes</span>
            <AlertTriangle className="w-4 h-4 text-amber-700" />
          </div>
          <p className="text-2xl font-black text-amber-900">{metrics?.ticketsPending ?? '—'}</p>
          <span className="text-[10px] text-amber-800 block">Requieren revisión inicial</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-sky-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-900">En Atención</span>
            <Clock className="w-4 h-4 text-sky-700" />
          </div>
          <p className="text-2xl font-black text-sky-900">{metrics?.ticketsInReview ?? '—'}</p>
          <span className="text-[10px] text-sky-700 block">Con trámite o informe en curso</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900">Resueltos</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-black text-emerald-900">{metrics?.ticketsClosed ?? '—'}</p>
          <span className="text-[10px] text-emerald-700 block">Atendidos y cerrados con éxito</span>
        </div>
      </div>

      {/* Triage Tickets Queue */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-700">
            Cola de Requerimientos Recientes
          </h2>
          <button
            onClick={() => navigate('/staff/inbox')}
            className="text-xs font-semibold text-amber-800 hover:underline flex items-center gap-1"
          >
            <span>Ver todos los tickets</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-stone-400">Cargando tickets...</div>
        ) : recentTickets.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-500">No hay tickets registrados.</div>
        ) : (
          <div className="divide-y divide-stone-100">
            {recentTickets.map((tkt) => (
              <div
                key={tkt.id}
                onClick={() => navigate(`/staff/tickets/${tkt.id}`)}
                className="py-3.5 px-3 hover:bg-stone-50 rounded-xl cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                id={`staff-recent-ticket-${tkt.id}`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-stone-800 bg-stone-100 px-2 py-0.2 rounded border border-stone-200">
                      {tkt.code}
                    </span>
                    <Badge variant="ticketStatus" value={tkt.status} size="sm" />
                    <Badge variant="priority" value={tkt.priority} size="sm" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-semibold text-stone-900 truncate">{tkt.subject}</h3>
                  <div className="flex items-center gap-3 text-[11px] text-stone-500">
                    <span>Estudiante: {tkt.studentName || 'Estudiante UNSCH'}</span>
                    <span>•</span>
                    <span>Área: {tkt.areaName || 'Área General'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs text-stone-500">
                  <span className="text-[11px] text-stone-400">
                    {new Date(tkt.updatedAt).toLocaleDateString('es-PE', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <ChevronRight className="w-4 h-4 text-stone-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
