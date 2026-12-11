import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  User,
  GraduationCap,
  Mail,
  Phone,
  Building,
  Shield,
  Lock,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, profile } = useAuth();

  const [phone, setPhone] = useState((profile as any)?.phone || '966 123 456');
  const [altEmail, setAltEmail] = useState('correo.personal@gmail.com');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingInfo, setSavingInfo] = useState(false);
  const [infoSuccess, setInfoSuccess] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingInfo(true);
    setTimeout(() => {
      setSavingInfo(false);
      setInfoSuccess(true);
      setTimeout(() => setInfoSuccess(false), 3000);
    }, 600);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    if (newPassword !== confirmPassword) {
      setPassError('Las contraseñas no coinciden.');
      return;
    }
    if (newPassword.length < 6) {
      setPassError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setSavingPass(true);
    try {
      // Simulate pass update
      setTimeout(() => {
        setSavingPass(false);
        setPassSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setPassSuccess(false), 3000);
      }, 700);
    } catch (err: any) {
      setPassError(err.message || 'Error al cambiar contraseña.');
      setSavingPass(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in duration-200">
      <div>
        <h1 className="text-xl font-bold text-stone-900">Perfil del Estudiante</h1>
        <p className="text-xs text-stone-500 mt-0.5">
          Datos de filiación académica institucional y preferencias de cuenta
        </p>
      </div>

      {/* Institutional Academic Card */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-amber-800 text-white flex items-center justify-center text-2xl font-bold font-sans shadow-md border-2 border-amber-600/30">
            {user?.name?.slice(0, 2).toUpperCase() || 'UN'}
          </div>

          <div className="text-center sm:text-left space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Alumno Regular · Matrícula 2026-I</span>
            </div>
            <h2 className="text-xl font-extrabold text-stone-900 font-sans">{user?.name}</h2>
            <p className="text-xs text-stone-500">{user?.email}</p>
          </div>
        </div>

        {/* Academic Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-stone-50 border border-stone-100 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Código Universitario</span>
            <span className="font-mono font-bold text-stone-900 text-sm mt-0.5 block">
              {user?.universityCode || '2022019482'}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Facultad</span>
            <span className="font-semibold text-stone-800 mt-0.5 block truncate">
              {(profile as any)?.faculty || 'Ing. Minas, Geología y Civil'}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Escuela Profesional</span>
            <span className="font-semibold text-stone-800 mt-0.5 block truncate">
              {(profile as any)?.school || 'Ingeniería de Sistemas'}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Ciclo Académico</span>
            <span className="font-semibold text-stone-800 mt-0.5 block">
              Ciclo {(profile as any)?.academicCycle || 'VIII'}
            </span>
          </div>
        </div>
      </div>

      {/* Contact Details Form */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
            Información de Contacto para Notificaciones
          </h3>
          {infoSuccess && (
            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Guardado exitosamente
            </span>
          )}
        </div>

        <form onSubmit={handleSaveContact} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="profile-phone">
              Número Telefónico / Celular
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="profile-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="profile-alt-email">
              Correo Electrónico Alternativo
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="profile-alt-email"
                type="email"
                value={altEmail}
                onChange={(e) => setAltEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingInfo}
              id="save-profile-contact-btn"
              className="px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              {savingInfo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Guardar Cambios</span>
            </button>
          </div>
        </form>
      </div>

      {/* Password Security Form */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-stone-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">Seguridad y Acceso</h3>
          {passSuccess && (
            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Contraseña actualizada
            </span>
          )}
        </div>

        {passError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{passError}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="curr-pass">
              Contraseña Actual
            </label>
            <input
              id="curr-pass"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="new-pass">
              Nueva Contraseña
            </label>
            <input
              id="new-pass"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1" htmlFor="conf-pass">
              Confirmar Nueva Contraseña
            </label>
            <input
              id="conf-pass"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:border-amber-700 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingPass}
            id="save-new-password-btn"
            className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            {savingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>Actualizar Contraseña</span>
          </button>
        </form>
      </div>
    </div>
  );
};
