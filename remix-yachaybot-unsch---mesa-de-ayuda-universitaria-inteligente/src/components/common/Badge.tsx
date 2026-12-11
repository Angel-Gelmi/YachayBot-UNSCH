import React from 'react';
import { TicketPriority, TicketStatus, SupportLevel, Role, VersionStatus, ProcessingStatus } from '../../types';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'default' | 'ticketStatus' | 'supportLevel' | 'role' | 'priority' | 'versionStatus';
  value?: TicketStatus | SupportLevel | Role | TicketPriority | VersionStatus | ProcessingStatus | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  value,
  className = '',
  size = 'md',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  let colorClasses = 'bg-stone-100 text-stone-700 border border-stone-200';
  let label = children;

  if (variant === 'ticketStatus' && value) {
    switch (value as TicketStatus) {
      case 'PENDING':
        colorClasses = 'bg-amber-50 text-amber-800 border-amber-200/80';
        label = label || 'Pendiente';
        break;
      case 'ASSIGNED':
        colorClasses = 'bg-blue-50 text-blue-800 border-blue-200/80';
        label = label || 'Asignado';
        break;
      case 'IN_REVIEW':
        colorClasses = 'bg-purple-50 text-purple-800 border-purple-200/80';
        label = label || 'En Revisión';
        break;
      case 'ANSWERED':
        colorClasses = 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
        label = label || 'Respondido';
        break;
      case 'CLOSED':
        colorClasses = 'bg-stone-100 text-stone-600 border-stone-200';
        label = label || 'Cerrado';
        break;
    }
  } else if (variant === 'supportLevel' && value) {
    switch (value as SupportLevel) {
      case 'HIGH':
        colorClasses = 'bg-emerald-50 text-emerald-800 border-emerald-300';
        label = label || 'Soporte Normativo Alto';
        break;
      case 'MEDIUM':
        colorClasses = 'bg-amber-50 text-amber-800 border-amber-300';
        label = label || 'Soporte Moderado';
        break;
      case 'INSUFFICIENT':
        colorClasses = 'bg-rose-50 text-rose-800 border-rose-300';
        label = label || 'Sin Sustento / Derivar Ticket';
        break;
    }
  } else if (variant === 'role' && value) {
    switch (value as Role) {
      case 'STUDENT':
        colorClasses = 'bg-amber-100 text-amber-900 border-amber-300';
        label = label || 'Estudiante';
        break;
      case 'STAFF':
        colorClasses = 'bg-sky-100 text-sky-900 border-sky-300';
        label = label || 'Personal';
        break;
      case 'ADMIN':
        colorClasses = 'bg-purple-100 text-purple-900 border-purple-300';
        label = label || 'Administrador';
        break;
    }
  } else if (variant === 'priority' && value) {
    switch (value as TicketPriority) {
      case 'LOW':
        colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';
        label = label || 'Baja';
        break;
      case 'MEDIUM':
        colorClasses = 'bg-amber-50 text-amber-800 border-amber-200';
        label = label || 'Media';
        break;
      case 'HIGH':
        colorClasses = 'bg-rose-50 text-rose-800 border-rose-200 font-semibold';
        label = label || 'Alta';
        break;
    }
  } else if (variant === 'versionStatus' && value) {
    switch (value as VersionStatus) {
      case 'ACTIVE':
        colorClasses = 'bg-emerald-100 text-emerald-900 border-emerald-300 font-medium';
        label = label || 'Vigente';
        break;
      case 'DRAFT':
        colorClasses = 'bg-amber-100 text-amber-900 border-amber-300';
        label = label || 'Borrador';
        break;
      case 'INACTIVE':
        colorClasses = 'bg-stone-200 text-stone-700 border-stone-300';
        label = label || 'Derogada';
        break;
      case 'ARCHIVED':
        colorClasses = 'bg-stone-100 text-stone-500 border-stone-200';
        label = label || 'Archivada';
        break;
    }
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border tracking-tight whitespace-nowrap ${sizeClasses} ${colorClasses} ${className}`}
    >
      {label}
    </span>
  );
};
