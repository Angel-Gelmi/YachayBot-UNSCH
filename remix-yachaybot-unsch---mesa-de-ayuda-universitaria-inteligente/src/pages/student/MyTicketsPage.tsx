import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { Ticket, TicketPriority, TicketStatus } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Ticket as TicketIcon,
  Plus,
  Search,
  ChevronRight,
  Clock,
  Filter,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const MyTicketsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // New ticket modal state
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Trámites y Servicios');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setNewModalOpen(true);
      const initialCat = searchParams.get('cat');
      const initialSubj = searchParams.get('subj');
      if (initialCat) setCategory(initialCat);
      if (initialSubj) setSubject(`Consulta sobre ${initialSubj}`);
    }
  }, [searchParams]);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await api.getTickets({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
      });
      setTickets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [statusFilter]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const newTkt = await api.createTicket({
        subject,
        description,
        category,
        priority,
      });
      setNewModalOpen(false);
      setSubject('');
      setDescription('');
      navigate(`/app/tickets/${newTkt.id}`);
    } catch (err: any) {
      setError(err.message || 'Error al crear el ticket.');
    } finally {
      setCreating(false);
    }
  };

  const filteredTickets = tickets.filter(
    (t) =>
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Mis Tickets de Atención Universitaria</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Seguimiento directo a tus solicitudes de grado, matrícula, pagos y trámites administrativos
          </p>
        </div>

        <button
          onClick={() => setNewModalOpen(true)}
          id="create-new-ticket-btn"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Nuevo Ticket</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              id={`tab-filter-${tab.id}`}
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

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por código o asunto..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="ticket-search-input"
            className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
          />
        </div>
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-stone-400 font-medium">Cargando tus tickets...</div>
      ) : filteredTickets.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
          <CheckCircle2 className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="text-sm font-bold text-stone-800">No hay tickets en este estado</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Si tienes dudas que no fueron resueltas por YachayBot, puedes registrar un ticket aquí.
          </p>
          <button
            onClick={() => setNewModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-800 text-white text-xs font-bold"
          >
            Registrar Ticket
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTickets.map((tkt) => (
            <div
              key={tkt.id}
              onClick={() => navigate(`/app/tickets/${tkt.id}`)}
              className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-sm transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              id={`ticket-card-${tkt.id}`}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                    {tkt.code}
                  </span>
                  <Badge variant="ticketStatus" value={tkt.status} size="sm" />
                  <Badge variant="priority" value={tkt.priority} size="sm" />
                  <span className="text-[11px] text-stone-500">• {tkt.areaName || 'Área General'}</span>
                </div>

                <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 leading-snug truncate">
                  {tkt.subject}
                </h3>

                <p className="text-xs text-stone-500 line-clamp-1">{tkt.description}</p>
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

      {/* New Ticket Modal */}
      <Modal
        isOpen={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        title="Registrar Nuevo Ticket de Consulta / Atención"
        subtitle="Tu requerimiento será asignado al área universitaria responsable para su atención oficial."
        maxWidth="lg"
        id="create-ticket-modal"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="new-tkt-subject">
              Asunto
            </label>
            <input
              id="new-tkt-subject"
              type="text"
              required
              placeholder="Ej: Consulta sobre plazo límite de pago de matrícula 2026"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="new-tkt-cat">
                Categoría / Área
              </label>
              <select
                id="new-tkt-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
              >
                <option value="Trámites y Servicios">Trámites Generales</option>
                <option value="Matrícula y Registros">Matrícula y Rectificación</option>
                <option value="Grados y Títulos">Grados y Títulos (Bachiller/Título)</option>
                <option value="Pagos y Tesorería">Pagos y Tasas TUPA</option>
                <option value="Bienestar Universitario">Bienestar Universitario / Comedor</option>
                <option value="Biblioteca Central">Biblioteca y Carné</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="new-tkt-prio">
                Prioridad
              </label>
              <select
                id="new-tkt-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
              >
                <option value="LOW">Baja (Consulta general)</option>
                <option value="MEDIUM">Media (Trámite regular)</option>
                <option value="HIGH">Alta (Vencimiento de plazo próximo)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="new-tkt-desc">
              Descripción y Sustento
            </label>
            <textarea
              id="new-tkt-desc"
              rows={4}
              required
              placeholder="Explica con claridad los detalles de tu solicitud para que el personal atienda tu requerimiento con rapidez..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating}
              id="submit-create-ticket-btn"
              className="px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50"
            >
              {creating ? 'Registrando...' : 'Registrar Ticket'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
