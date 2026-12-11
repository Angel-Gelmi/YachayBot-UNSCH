import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { DocumentItem } from '../../types';
import { DocumentViewerModal } from '../../components/common/DocumentViewerModal';
import {
  BookOpen,
  Search,
  FileText,
  Calendar,
  Layers,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DocumentsLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api
      .getDocuments({
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        search: searchQuery || undefined,
      })
      .then(setDocuments)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [categoryFilter, searchQuery]);

  const categories = [
    { id: 'ALL', label: 'Todos' },
    { id: 'REGLAMENTO', label: 'Reglamentos' },
    { id: 'DIRECTIVA', label: 'Directivas' },
    { id: 'ESTATUTO', label: 'Estatuto' },
    { id: 'TUPA', label: 'TUPA' },
    { id: 'RESOLUCION', label: 'Resoluciones' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Biblioteca Normativa Institucional</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Estatuto, reglamentos, directivas y resoluciones vigentes de la UNSCH indexadas en YachayBot
          </p>
        </div>

        <button
          onClick={() => navigate('/app/chat')}
          id="ask-doc-yachaybot-btn"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold transition-all border border-amber-300/80 shadow-2xs"
        >
          <Sparkles className="w-4 h-4 text-amber-800" />
          <span>Hacer Pregunta Normativa</span>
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
              id={`doc-cat-filter-${c.id}`}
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
            placeholder="Buscar por título, código o resolución..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="documents-search-input"
            className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
          />
        </div>
      </div>

      {/* Document Grid */}
      {loading ? (
        <div className="py-16 text-center text-xs text-stone-400 font-medium">
          Cargando documentos normativos...
        </div>
      ) : documents.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm">
          <BookOpen className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <p className="text-xs text-stone-500">No se encontraron documentos con los filtros seleccionados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {documents.map((doc) => {
            const activeVer = doc.activeVersion;

            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between group space-y-4"
                id={`doc-card-${doc.id}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                      {doc.category}
                    </span>
                    <span className="text-[10px] font-mono text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                      {doc.code}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 leading-snug">
                    {doc.title}
                  </h3>

                  <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">{doc.description}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-stone-100 text-xs text-stone-600">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-500">Resolución:</span>
                    <span className="font-semibold text-stone-800 truncate max-w-[170px]">
                      {doc.resolutionNumber || 'R.CU Oficial'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1 text-stone-500">
                      <Layers className="w-3.5 h-3.5 text-stone-400" />
                      <span>Versión Vigente:</span>
                    </span>
                    <span className="font-mono font-bold text-amber-900">
                      v{activeVer?.versionNumber || '1.0'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1 text-stone-500">
                      <Calendar className="w-3.5 h-3.5 text-stone-400" />
                      <span>Aprobación:</span>
                    </span>
                    <span className="text-stone-700">
                      {doc.effectiveDate
                        ? new Date(doc.effectiveDate).toLocaleDateString('es-PE', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Vigente'}
                    </span>
                  </div>

                  {activeVer && (
                    <button
                      onClick={() => setSelectedVersionId(activeVer.id)}
                      id={`open-doc-modal-btn-${doc.id}`}
                      className="w-full mt-2 py-2 px-3 rounded-xl bg-stone-100 hover:bg-amber-100 text-stone-800 hover:text-amber-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-800" />
                      <span>Explorar Texto Normativo</span>
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedVersionId && (
        <DocumentViewerModal versionId={selectedVersionId} onClose={() => setSelectedVersionId(null)} />
      )}
    </div>
  );
};
