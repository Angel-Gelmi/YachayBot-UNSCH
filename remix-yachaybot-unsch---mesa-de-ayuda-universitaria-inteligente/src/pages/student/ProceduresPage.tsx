import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Procedure } from '../../types';
import {
  FolderKanban,
  Search,
  Clock,
  Coins,
  ChevronRight,
  Sparkles,
  Building,
} from 'lucide-react';

export const ProceduresPage: React.FC = () => {
  const navigate = useNavigate();
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getProcedures({
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        search: searchQuery || undefined,
      })
      .then(setProcedures)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [categoryFilter, searchQuery]);

  const categories = [
    { id: 'ALL', label: 'Todos los trámites' },
    { id: 'Académico', label: 'Académico' },
    { id: 'Matrícula', label: 'Matrícula' },
    { id: 'Grados y Títulos', label: 'Grados y Títulos' },
    { id: 'Bienestar Universitario', label: 'Bienestar Universitario' },
    { id: 'Biblioteca', label: 'Biblioteca' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Catálogo de Trámites y Servicios UNSCH</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Guía oficial de requisitos, tasas TUPA y plazos de atención para la comunidad universitaria
          </p>
        </div>

        <button
          onClick={() => navigate('/app/chat')}
          id="ask-yachaybot-procedures-btn"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold transition-all border border-amber-300/80 shadow-2xs"
        >
          <Sparkles className="w-4 h-4 text-amber-800" />
          <span>Consultar en YachayBot</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryFilter(c.id)}
              id={`cat-filter-${c.id}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                categoryFilter === c.id
                  ? 'bg-amber-800 text-white font-semibold shadow-2xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por nombre o palabra clave..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="procedure-search-input"
            className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
          />
        </div>
      </div>

      {/* Procedures Grid */}
      {loading ? (
        <div className="py-16 text-center text-xs text-stone-400 font-medium">
          Cargando catálogo de trámites...
        </div>
      ) : procedures.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm">
          <FolderKanban className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <p className="text-xs text-stone-500">No se encontraron trámites que coincidan con la búsqueda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {procedures.map((proc) => (
            <div
              key={proc.id}
              onClick={() => navigate(`/app/tramites/${proc.slug}`)}
              className="bg-white rounded-2xl border border-stone-200 p-5 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group space-y-4"
              id={`procedure-card-${proc.slug}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                    {proc.category}
                  </span>
                  <span className="text-[10px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                    {proc.modality}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 leading-snug">
                  {proc.name}
                </h3>

                <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">{proc.description}</p>
              </div>

              <div className="space-y-2 pt-3 border-t border-stone-100 text-xs text-stone-600">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 text-stone-500">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span>Plazo:</span>
                  </span>
                  <span className="font-semibold text-stone-800">{proc.estimatedTime}</span>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 text-stone-500">
                    <Coins className="w-3.5 h-3.5 text-stone-400" />
                    <span>Costo TUPA:</span>
                  </span>
                  <span className="font-semibold text-amber-900">{proc.cost}</span>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs font-semibold text-amber-800 group-hover:text-amber-950">
                  <span>Ver requisitos y pasos</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
