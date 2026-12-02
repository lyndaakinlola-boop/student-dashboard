import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SEED_SETTINGS } from '../data/portalSeed';
import { getCurrentSession, getInstitutionSettings, signOutPortal } from '../lib/api';
import type { InstitutionSettings, PortalUserSession } from '../types/portal';

interface PortalContextValue {
  settings: InstitutionSettings;
  session: PortalUserSession | null;
  authLoading: boolean;
  refreshSettings: () => Promise<void>;
  refreshSession: () => Promise<PortalUserSession | null>;
  setSessionLocal: (s: PortalUserSession | null) => void;
  logout: () => Promise<void>;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<InstitutionSettings>(SEED_SETTINGS);
  const [session, setSession] = useState<PortalUserSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    const data = await getInstitutionSettings();
    setSettings(data);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const current = await getCurrentSession();
      setSession(current);
      return current;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    refreshSession();
  }, [refreshSettings, refreshSession]);

  const logout = useCallback(async () => {
    await signOutPortal();
    setSession(null);
  }, []);

  return (
    <PortalContext.Provider
      value={{
        settings,
        session,
        authLoading,
        refreshSettings,
        refreshSession,
        setSessionLocal: setSession,
        logout,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
