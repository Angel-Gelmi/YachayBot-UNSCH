import React from 'react';
import { Outlet } from 'react-router-dom';
import { UNSCHLogo } from '../components/common/UNSCHLogo';

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-stone-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle institutional pattern backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 flex flex-col items-center">
        <UNSCHLogo size="lg" />
        <h2 className="mt-4 text-center text-xl font-bold tracking-tight text-stone-900 font-sans">
          Asistente de consultas UNSCH
        </h2>
        <p className="mt-1 text-center text-xs text-stone-500 max-w-xs">
          Información para estudiantes y personas interesadas, respaldada por documentos oficiales.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl border border-stone-200/80 rounded-2xl">
          <Outlet />
        </div>
      </div>

      <footer className="mt-8 text-center text-xs text-stone-500 relative z-10">
        UNSCH Ayacucho, Perú · Fundada el 3 de Julio de 1677
      </footer>
    </div>
  );
};
