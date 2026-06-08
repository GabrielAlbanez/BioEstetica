import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as authService from '../services/authService';
import * as serviceService from '../services/serviceService';
import * as appointmentService from '../services/appointmentService';
import { configureApiClient } from '../services/apiClient';

const STORAGE_KEY = 'bioestetica-auth';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [servicos, setServicos] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);

  const tokensRef = useRef({ accessToken: null, refreshToken: null });
  tokensRef.current = { accessToken, refreshToken };

  const applyTokens = useCallback((nextAccessToken, nextRefreshToken) => {
    tokensRef.current = {
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
    };
    setAccessToken(nextAccessToken);
    setRefreshToken(nextRefreshToken);
  }, []);

  const refreshSession = useCallback(async () => {
    const currentRefreshToken = tokensRef.current.refreshToken;
    if (!currentRefreshToken) throw new Error('Sessão expirada.');

    const session = await authService.refreshToken(currentRefreshToken);
    applyTokens(session.accessToken, session.refreshToken);
    return session;
  }, [applyTokens]);

  const loadAppData = useCallback(async (token) => {
    const activeToken = token || tokensRef.current.accessToken;
    if (!activeToken) return;

    setLoadingData(true);
    try {
      const [profileData, servicesData, appointmentsData] = await Promise.all([
        authService.getProfile(activeToken),
        serviceService.getServices(),
        appointmentService.getAppointments(),
      ]);

      setUser(profileData.user);
      setServicos(servicesData);
      setAgendamentos(appointmentsData);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    configureApiClient({
      getAccessToken: () => tokensRef.current.accessToken,
      refreshSession,
    });
  }, [refreshSession]);

  useEffect(() => {
    async function loadSession() {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (!json) return;

        const saved = JSON.parse(json);
        if (!saved?.accessToken || !saved?.refreshToken) return;

        applyTokens(saved.accessToken, saved.refreshToken);
        setUser(saved.user ?? null);
        setIsAuthenticated(true);

        try {
          await loadAppData(saved.accessToken);
        } catch (error) {
          try {
            const session = await authService.refreshToken(saved.refreshToken);
            applyTokens(session.accessToken, session.refreshToken);
            await loadAppData(session.accessToken);
          } catch {
            await AsyncStorage.removeItem(STORAGE_KEY);
            tokensRef.current = { accessToken: null, refreshToken: null };
            setUser(null);
            setAccessToken(null);
            setRefreshToken(null);
            setIsAuthenticated(false);
            setServicos([]);
            setAgendamentos([]);
          }
        }
      } catch (error) {
        console.warn('Erro ao carregar sessão:', error);
      } finally {
        setCarregando(false);
      }
    }

    loadSession();
  }, [loadAppData, applyTokens]);

  useEffect(() => {
    if (carregando) return;
    if (!isAuthenticated) {
      AsyncStorage.removeItem(STORAGE_KEY).catch(() => null);
      return;
    }

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, accessToken, refreshToken })
    ).catch((error) => console.warn('Erro ao salvar sessão:', error));
  }, [user, accessToken, refreshToken, carregando, isAuthenticated]);

  const signIn = useCallback(async ({ email, password }) => {
    setLoadingAction(true);
    try {
      const session = await authService.login({ email, password });
      setUser(session.user);
      applyTokens(session.accessToken, session.refreshToken);
      setIsAuthenticated(true);
      await loadAppData(session.accessToken);
      return session;
    } finally {
      setLoadingAction(false);
    }
  }, [loadAppData, applyTokens]);

  const signUp = useCallback(async ({ name, email, password, avatarUri, avatarMimeType }) => {
    setLoadingAction(true);
    try {
      const session = await authService.register({ name, email, password, avatarUri, avatarMimeType });
      setUser(session.user);
      applyTokens(session.accessToken, session.refreshToken);
      setIsAuthenticated(true);
      await loadAppData(session.accessToken);
      return session;
    } finally {
      setLoadingAction(false);
    }
  }, [loadAppData, applyTokens]);

  const signOut = useCallback(async () => {
    setLoadingAction(true);
    try {
      if (refreshToken) {
        await authService.logout(refreshToken).catch(() => null);
      }
    } finally {
      tokensRef.current = { accessToken: null, refreshToken: null };
      setUser(null);
      setAccessToken(null);
      setRefreshToken(null);
      setIsAuthenticated(false);
      setServicos([]);
      setAgendamentos([]);
      setLoadingAction(false);
    }
  }, [refreshToken]);

  const updateProfile = useCallback(async ({ name, email, avatarUri, avatarMimeType }) => {
    setLoadingAction(true);
    try {
      const session = await authService.updateProfile({
        accessToken,
        name,
        email,
        avatarUri,
        avatarMimeType,
      });
      setUser((prev) => ({ ...prev, ...session.user }));
      return session;
    } finally {
      setLoadingAction(false);
    }
  }, [accessToken]);

  const adicionarAgendamento = useCallback(async (agendamento) => {
    const created = await appointmentService.createAppointment({
      serviceId: agendamento.servicoId,
      date: agendamento.data,
      time: agendamento.horario,
    });
    setAgendamentos((prev) => [...prev, created]);
    return created;
  }, []);

  const cancelarAgendamento = useCallback(async (id) => {
    const cancelled = await appointmentService.cancelAppointment(id);
    setAgendamentos((prev) =>
      prev.map((ag) => (ag.id === String(id) ? cancelled : ag))
    );
    return cancelled;
  }, []);

  const recarregarAgendamentos = useCallback(async () => {
    const appointments = await appointmentService.getAppointments();
    setAgendamentos(appointments);
    return appointments;
  }, []);

  const value = {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    carregando,
    loadingAction,
    loadingData,
    servicos,
    agendamentos,
    signIn,
    signUp,
    signOut,
    refreshSession,
    updateProfile,
    adicionarAgendamento,
    cancelarAgendamento,
    recarregarAgendamentos,
    loadAppData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export default function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore deve ser usado dentro de <AppProvider>');
  return ctx;
}
