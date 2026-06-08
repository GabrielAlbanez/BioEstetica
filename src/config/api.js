const host = 'http://192.168.15.37:3333';

export const API_HOST = host;
export const API_BASE_URL = `${host}/api`;

export function apiUrl(path = '') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
