import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, StudentProfile, StaffProfile, Role } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  profile: StudentProfile | StaffProfile | null;
  role: Role;
  isAuthenticated: boolean;
  isLoading: boolean;
  loading: boolean;
  unreadNotifications: number;
  geminiConfigured: boolean;
  login: (identifier: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  switchDemoRole: (targetRole: Role) => Promise<void>;
  refreshMe: () => Promise<void>;
  decrementUnreadNotifications: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | StaffProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(true);

  const refreshMe = useCallback(async () => {
    try {
      const data = await api.getMe();
      setUser(data.user);
      setProfile(data.profile);
      setUnreadNotifications(data.unreadNotificationsCount || 0);
      setGeminiConfigured(data.geminiConfigured);
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (identifier: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(identifier, pass);
      setUser(res.user);
      setProfile(res.profile);
      await refreshMe();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      console.warn('Logout warning:', e);
    } finally {
      setUser(null);
      setProfile(null);
      setUnreadNotifications(0);
    }
  };

  const switchDemoRole = async (targetRole: Role) => {
    setIsLoading(true);
    try {
      const res = await api.switchDemoRole(targetRole);
      setUser(res.user);
      setProfile(res.profile);
      await refreshMe();
    } finally {
      setIsLoading(false);
    }
  };

  const decrementUnreadNotifications = () => {
    setUnreadNotifications((prev) => Math.max(0, prev - 1));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role: user?.role || 'STUDENT',
        isAuthenticated: Boolean(user),
        isLoading,
        loading: isLoading,
        unreadNotifications,
        geminiConfigured,
        login,
        logout,
        switchDemoRole,
        refreshMe,
        decrementUnreadNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
