import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Ticket, TicketStatus } from '../../types';
import { Badge } from '../../components/common/Badge';
import {
  Inbox,
  Search,
  Filter,
  ChevronRight,
  Clock,
  UserCheck,
  Building,
  AlertCircle,
} from 'lucide-react';

export const StaffTicketInboxPage: React.FC = () => {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await api.getTickets({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        priority: priorityFilter !== 'ALL' ? priorityFilter : undefined,
      });
      setTickets(data.filter(t=>(statusFilter==='ALL'||t.status===statusFilter)&&(priorityFilter==='ALL'||t.priority===priorityFilter)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [statusFilter, priorityFilter]);

  const filteredTickets = tickets.filter(
    (t) =>
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.studentName && t.studentName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const statusTabs = [
    { id: 'ALL', label: 'Todos' },
    { id: 'PENDING', label: 'Pendientes' },
    { id: 'ASSIGNED', label: 'Asignados' },
    { id: 'IN_REVIEW', label: 'En Revisión' },
    { id: 'ANSWERED', label: 'Respondidos' },
    { id: 'CLOSED', label: 'Cerrados' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-stone-900">Bandeja de Entrada de Requerimientos</h1>
        <p className="text-xs text-stone-500 mt-0.5">
          Gestión de tickets registrados por estudiantes y derivados desde el asistente YachayBot
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm space-y-3">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              id={`staff-tab-${tab.id}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                statusFilter === tab.id
                  ? 'bg-amber-800 text-white font-semibold shadow-2xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-stone-500">Prioridad:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1 text-stone-800 outline-none"
            >
              <option value="ALL">Todas las prioridades</option>
              <option value="LOW">Baja</option>
              <option value="MEDIUM">Media</option>
              <option value="HIGH">Alta</option>
            </select>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar por código, estudiante o asunto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="staff-search-input"
              className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-stone-400 font-medium">Cargando tickets...</div>
      ) : filteredTickets.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-2">
          <Inbox className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="text-sm font-bold text-stone-800">No hay tickets en este filtro</h3>
          <p className="text-xs text-stone-500">Todo el flujo de atención se encuentra actualizado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTickets.map((tkt) => (
            <div
              key={tkt.id}
              onClick={() => navigate(`/staff/tickets/${tkt.id}`)}
              className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-sm transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              id={`staff-ticket-card-${tkt.id}`}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                    {tkt.code}
                  </span>
                  <Badge variant="ticketStatus" value={tkt.status} size="sm" />
                  <Badge variant="priority" value={tkt.priority} size="sm" />
                  <span className="text-[11px] text-stone-500">
                    Área: <strong className="text-stone-700">{(tkt as any).area?.name || 'Pendiente de asignación'}</strong>
                  </span>
                </div>

                <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 leading-snug truncate">
                  {tkt.subject}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
                  <span>
                    Estudiante: <strong className="text-stone-700">{(tkt as any).student?.name || 'Estudiante UNSCH'}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Asignado: {tkt.assignedToName ? <strong className="text-stone-700">{tkt.assignedToName}</strong> : 'Sin asignar'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 text-xs text-stone-500 pt-2 md:pt-0 border-t md:border-t-0 border-stone-100">
                <div className="flex flex-col text-right">
                  <span className="text-[10px] text-stone-400">Actualizado</span>
                  <span className="font-medium text-stone-700">
                    {new Date(tkt.updatedAt).toLocaleDateString('es-PE', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-stone-400 group-hover:text-amber-800 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
