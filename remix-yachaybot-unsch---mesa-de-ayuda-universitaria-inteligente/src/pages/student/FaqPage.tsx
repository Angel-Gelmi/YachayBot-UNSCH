import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { FAQ } from '../../types';
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export const FaqPage: React.FC = () => {
  const navigate = useNavigate();
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getFaqs({
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
      })
      .then((data) => {
        setFaqs(data);
        // Open first 2 by default
        if (data.length > 0) {
          setOpenIds({ [data[0].id]: true, [data[1]?.id]: true });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [categoryFilter]);

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const categories = [
    { id: 'ALL', label: 'Todas' },
    { id: 'General', label: 'General' },
    { id: 'Matrícula', label: 'Matrícula' },
    { id: 'Grados y Títulos', label: 'Grados y Títulos' },
    { id: 'Pagos y TUPA', label: 'Pagos y TUPA' },
    { id: 'Bienestar', label: 'Bienestar Universitario' },
  ];

  const filteredFaqs = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Preguntas Frecuentes Institucionales</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Respuestas a las dudas más comunes sobre procesos académicos y administrativos UNSCH
          </p>
        </div>

        <button
          onClick={() => navigate('/app/chat')}
          id="ask-yachaybot-faq-btn"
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
              id={`faq-cat-filter-${c.id}`}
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
            placeholder="Buscar por pregunta o palabra clave..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="faq-search-input"
            className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
          />
        </div>
      </div>

      {/* FAQs Accordion */}
      {loading ? (
        <div className="py-16 text-center text-xs text-stone-400 font-medium">Cargando preguntas frecuentes...</div>
      ) : filteredFaqs.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm">
          <HelpCircle className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <p className="text-xs text-stone-500">No se encontraron preguntas frecuentes para este criterio.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = Boolean(openIds[faq.id]);

            return (
              <div
                key={faq.id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs transition-all"
                id={`faq-accordion-${faq.id}`}
              >
                <button
                  type="button"
                  onClick={() => toggleOpen(faq.id)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                      {faq.category}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-stone-900">{faq.question}</h3>
                  </div>
                  <div className="p-1 rounded-lg bg-stone-100 text-stone-500 shrink-0">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 space-y-4 border-t border-stone-100">
                    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                      {faq.answer}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100 text-xs">
                      {faq.normativeRef && (
                        <div className="flex items-center gap-1.5 text-stone-500 text-[11px]">
                          <BookOpen className="w-3.5 h-3.5 text-amber-800" />
                          <span>Sustento: {faq.normativeRef}</span>
                        </div>
                      )}

                      <button
                        onClick={() => navigate(`/app/chat?hint=${encodeURIComponent(faq.question)}`)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-950 hover:underline"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Profundizar con YachayBot</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
