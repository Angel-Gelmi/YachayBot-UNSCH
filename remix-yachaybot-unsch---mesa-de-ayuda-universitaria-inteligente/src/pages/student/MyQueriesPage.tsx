import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { ConversationItem } from '../../types';
import { MessageSquare, Trash2, ArrowRight, Plus, Search, Calendar } from 'lucide-react';

export const MyQueriesPage: React.FC = () => {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [search, setSearch] = useState('');
  const [error,setError]=useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getConversations()
      .then(setConversations)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('¿Deseas eliminar esta conversación de tu historial?')) return;
    try {
      await api.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
    } catch (err:any) {
      setError(err.message);
    }
  };

  const filtered = conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Mis Consultas Guardadas</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Historial de interacciones y consultas normativas realizadas a YachayBot
          </p>
        </div>

        <button
          onClick={() => navigate('/app/chat')}
          id="new-query-page-btn"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Consulta</span>
        </button>
      </div>

      {error&&<p role="alert">{error}</p>}
      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar en mis consultas guardadas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          id="queries-search-input"
          className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-amber-700"
        />
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-stone-400 font-medium">Cargando consultas...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
          <MessageSquare className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="text-sm font-bold text-stone-800">No hay consultas registradas</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Puedes hacer preguntas sobre requisitos de trámites y resoluciones a YachayBot.
          </p>
          <button
            onClick={() => navigate('/app/chat')}
            className="px-4 py-2 rounded-xl bg-amber-800 text-white text-xs font-bold"
          >
            Iniciar Primera Consulta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((conv) => (
            <div
              key={conv.id}
              role="link" tabIndex={0} aria-label={'Abrir consulta: '+conv.title}
              onKeyDown={e=>{if(e.target===e.currentTarget&&e.key==='Enter')navigate(`/app/chat?conversationId=${conv.id}`);}}
              onClick={() => navigate(`/app/chat?conversationId=${conv.id}`)}
              className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between group space-y-4"
              id={`query-card-${conv.id}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                    {conv.category}
                  </span>
                  <button
                    onClick={(e) => handleDelete(conv.id, e)}
                    className="text-stone-400 hover:text-rose-600 p-1 rounded transition-colors"
                    title="Eliminar consulta"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="text-xs font-bold text-stone-900 group-hover:text-amber-900 line-clamp-2 leading-snug">
                  {conv.title}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px] text-stone-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-stone-400" />
                  {new Date(conv.updatedAt).toLocaleDateString('es-PE', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span className="font-semibold text-amber-800 group-hover:underline flex items-center gap-0.5">
                  <span>Reanudar</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
