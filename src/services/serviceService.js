import { apiRequest } from './apiClient';

function normalizeService(service) {
  return {
    ...service,
    id: String(service.id),
  };
}

export async function getServices() {
  const data = await apiRequest('/services');
  return (data.services || []).map(normalizeService);
}
