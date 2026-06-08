import { apiUrl } from '../config/api';

let tokenProvider = null;

export function configureApiClient(provider) {
  tokenProvider = provider;
}

async function parseResponse(response) {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.message || 'Erro interno do servidor');
    error.status = response.status;
    throw error;
  }
  return body;
}

export async function apiRequest(path, options = {}, retry = true) {
  if (!tokenProvider) {
    throw new Error('API client não configurado.');
  }

  const { getAccessToken, refreshSession } = tokenProvider;
  const accessToken = getAccessToken();

  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (accessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(apiUrl(path), { ...options, headers });

  if (response.status === 401 && retry && refreshSession) {
    await refreshSession();
    return apiRequest(path, options, false);
  }

  return parseResponse(response);
}
