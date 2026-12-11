import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { DashboardMetrics } from '../../types';
import {
  BarChart3,
  TrendingUp,
  FileText,
  Ticket,
  Users,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  ThumbsUp,
  ThumbsDown,
  BrainCircuit,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboardMetrics()
      .then(setMetrics)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-stone-900">Panel de Control General · Administrador UNSCH</h1>
        <p className="text-xs text-stone-500 mt-0.5">
          Monitoreo en tiempo real del motor RAG, satisfacción de usuarios, base de conocimiento y tiempos de atención
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* RAG Resolution Rate */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Efectividad RAG
            </span>
            <BrainCircuit className="w-5 h-5 text-amber-800" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-stone-900">
              {metrics ? `${metrics.resolutionRate}%` : '—'}
            </span>
            <span className="text-xs text-emerald-600 font-bold">Certeza Alta/Media</span>
          </div>
          <p className="text-[11px] text-stone-500">Consultas resueltas sin derivación a ticket</p>
        </div>

        {/* Avg Response Time */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-sky-700">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              SLA Tickets
            </span>
            <Clock className="w-5 h-5 text-sky-800" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-stone-900">
              {metrics?.avgResponseHours ?? '—'}h
            </span>
            <span className="text-xs text-stone-500 font-medium">promedio</span>
          </div>
          <p className="text-[11px] text-stone-500">Tiempo medio de primera respuesta institucional</p>
        </div>

        {/* Total Documents & Chunks */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Acervo Normativo
            </span>
            <FileText className="w-5 h-5 text-emerald-800" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">
              {metrics?.documentsTotal ?? '—'}
            </span>
            <span className="text-xs text-stone-600 font-semibold">
              ({metrics?.chunksTotal ?? 0} fragmentos)
            </span>
          </div>
          <p className="text-[11px] text-stone-500">Vigentes con embeddings vectoriales calculados</p>
        </div>

        {/* Active Students & Staff */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-purple-700">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Comunidad Activa
            </span>
            <Users className="w-5 h-5 text-purple-800" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-stone-900">
              {metrics?.usersTotal ?? '—'}
            </span>
            <span className="text-xs text-stone-500 font-medium">usuarios</span>
          </div>
          <p className="text-[11px] text-stone-500">Estudiantes y personal habilitados en el sistema</p>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Knowledge Base Satisfaction & Feedback */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-700">
              Satisfacción de Respuestas YachayBot
            </h2>
            <Sparkles className="w-4 h-4 text-amber-800" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-200/80">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <ThumbsUp className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-stone-800 block">Respuestas Útiles</span>
                  <span className="text-[11px] text-stone-500">Confirmadas por estudiantes</span>
                </div>
              </div>
              <span className="text-xl font-bold text-emerald-800">
                {metrics?.feedbackStats.helpful ?? 0}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-200/80">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-rose-100 text-rose-800">
                  <ThumbsDown className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-stone-800 block">Reportes de Vacío Normativo</span>
                  <span className="text-[11px] text-stone-500">Requiere actualización de directiva</span>
                </div>
              </div>
              <span className="text-xl font-bold text-rose-800">
                {metrics?.feedbackStats.notHelpful ?? 0}
              </span>
            </div>
          </div>
        </div>

        {/* Frequently Unresolved Inquiries (Knowledge Gap Detection) */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-700">
              Oportunidades de Mejora Normativa
            </h2>
            <AlertCircle className="w-4 h-4 text-amber-800" />
          </div>

          <p className="text-xs text-stone-500">
            Temas con mayor índice de derivación a mesa de ayuda o retroalimentación negativa:
          </p>

          <div className="space-y-2.5">
            {[
              { topic: 'Plazo y requisitos de convalidación externa de cursos 2026', count: '18 consultas' },
              { topic: 'Tarifa y trámite de duplicado de carné universitario perdido', count: '14 consultas' },
              { topic: 'Exoneración de pago de comedor por tercio superior', count: '11 consultas' },
              { topic: 'Procedimiento de sustentación virtual para bachiller', count: '9 consultas' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between text-xs"
              >
                <span className="font-semibold text-stone-800 truncate max-w-[280px]">{item.topic}</span>
                <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
