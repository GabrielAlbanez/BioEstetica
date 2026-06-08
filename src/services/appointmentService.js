import { apiRequest } from './apiClient';

export async function getAppointments() {
  const data = await apiRequest('/appointments');
  return data.appointments || [];
}

export async function getAvailability(date) {
  const data = await apiRequest(`/appointments/availability?date=${encodeURIComponent(date)}`);
  return data.takenTimes || [];
}

export async function createAppointment({ serviceId, date, time }) {
  const data = await apiRequest('/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ serviceId: Number(serviceId), date, time }),
  });
  return data.appointment;
}

export async function cancelAppointment(id) {
  const data = await apiRequest(`/appointments/${id}/cancel`, {
    method: 'PATCH',
  });
  return data.appointment;
}
