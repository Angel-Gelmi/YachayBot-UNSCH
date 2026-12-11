import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Procedure } from '../../types';
import { DocumentViewerModal } from '../../components/common/DocumentViewerModal';
import {
  ArrowLeft,
  Clock,
  Coins,
  CheckSquare,
  ListOrdered,
  FileText,
  Building,
  Mail,
  Phone,
  Sparkles,
  Ticket,
  ExternalLink,
  Loader2,
} from 'lucide-react';

export const ProcedureDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [procedure, setProcedure] = useState<Procedure | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewingVersionId, setViewingVersionId] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getProcedure(slug)
      .then(setProcedure)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="py-24 text-center text-xs text-stone-400 font-medium flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-amber-800" />
        <p>Cargando información del trámite...</p>
      </div>
    );
  }

  if (!procedure) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-stone-600 font-medium">Trámite universitario no encontrado.</p>
        <Link to="/app/tramites" className="text-amber-800 text-xs font-bold underline">
          Volver al catálogo de trámites
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in duration-200">
      {/* Top back button */}
      <div>
        <Link
          to="/app/tramites"
          id="back-to-procedures-link"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al catálogo de trámites</span>
        </Link>
      </div>

      {/* Main Overview Card */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
              {procedure.category}
            </span>
            <span className="text-[10px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
              Modalidad: {procedure.modality}
            </span>
          </div>

          <h1 className="text-xl lg:text-2xl font-extrabold text-stone-900 font-sans leading-tight">
            {procedure.name}
          </h1>

          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{procedure.description}</p>
        </div>

        {/* Key Metrics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-amber-800 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Plazo Estimado</span>
              <span className="text-xs font-bold text-stone-900">{procedure.estimatedTime}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-amber-800 shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Tasa TUPA</span>
              <span className="text-xs font-bold text-amber-900">{procedure.cost}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-amber-800 shrink-0">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Área Competente</span>
              <span className="text-xs font-bold text-stone-900 truncate max-w-[160px] block">
                {procedure.areaName}
              </span>
            </div>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={() => navigate(`/app/chat?hint=${encodeURIComponent(procedure.name)}`)}
            id="procedure-chat-btn"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Consultar dudas con YachayBot</span>
          </button>

          <button
            onClick={() =>
              navigate(
                `/app/tickets?new=true&cat=${encodeURIComponent(procedure.category)}&subj=${encodeURIComponent(
                  procedure.name
                )}`
              )
            }
            id="procedure-create-ticket-btn"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
          >
            <Ticket className="w-4 h-4 text-stone-600" />
            <span>Registrar Ticket de Solicitud</span>
          </button>
        </div>
      </div>

      {/* Requirements Section */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-amber-800" />
          <h2 className="text-base font-bold text-stone-900">Requisitos Oficiales Exigidos</h2>
        </div>

        <div className="space-y-2.5">
          {procedure.requirements && procedure.requirements.length > 0 ? (
            procedure.requirements.map((req) => (
              <div
                key={req.id}
                className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-100 text-xs text-stone-800"
              >
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  {req.position}
                </span>
                <span className="leading-relaxed">{req.text}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-stone-500 italic">Requisitos generales según TUPA institucional vigente.</p>
          )}
        </div>
      </div>

      {/* Step by Step Section */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <ListOrdered className="w-5 h-5 text-amber-800" />
          <h2 className="text-base font-bold text-stone-900">Paso a Paso del Trámite</h2>
        </div>

        <div className="space-y-3">
          {procedure.steps && procedure.steps.length > 0 ? (
            procedure.steps.map((st) => (
              <div
                key={st.id}
                className="p-4 rounded-2xl border border-stone-200 bg-white space-y-1 relative pl-12"
              >
                <div className="absolute left-4 top-4 w-6 h-6 rounded-lg bg-amber-800 text-white font-bold text-xs flex items-center justify-center">
                  {st.position}
                </div>
                <h4 className="text-xs font-bold text-stone-900">{st.title}</h4>
                <p className="text-xs text-stone-600 leading-relaxed">{st.description}</p>
              </div>
            ))
          ) : (
            <p className="text-xs text-stone-500 italic">Los pasos se rigen por la directiva académica.</p>
          )}
        </div>
      </div>

      {/* Normative Basis and Area Contact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Document base card */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-800" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                Base Normativa Institucional
              </h3>
            </div>
            <h4 className="text-xs font-bold text-stone-900">
              {procedure.sourceDocumentTitle || 'Reglamento General UNSCH'}
            </h4>
            <p className="text-[11px] text-stone-500">
              Versión {procedure.sourceDocumentVersion || '1.0'} aprobada por Consejo Universitario
            </p>
          </div>

          {procedure.sourceDocumentVersionId && (
            <button
              onClick={() => setViewingVersionId(procedure.sourceDocumentVersionId || null)}
              id="view-procedure-norm-btn"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 hover:underline"
            >
              <span>Ver texto normativo completo</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Contact area card */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-800" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">Contacto de la Oficina</h3>
          </div>
          <p className="text-xs font-bold text-stone-900">{procedure.areaName}</p>
          <div className="space-y-1.5 text-xs text-stone-600 pt-1">
            {procedure.areaEmail && (
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-stone-400" />
                <span>{procedure.areaEmail}</span>
              </div>
            )}
            {procedure.areaPhone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>{procedure.areaPhone}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Document Viewer Modal */}
      {viewingVersionId && (
        <DocumentViewerModal versionId={viewingVersionId} onClose={() => setViewingVersionId(null)} />
      )}
    </div>
  );
};
