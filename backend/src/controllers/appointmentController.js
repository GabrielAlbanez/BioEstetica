const { findServiceById } = require('../models/Service');
const {
  findAllAppointments,
  findAppointmentById,
  findTakenTimesByDate,
  isTimeSlotTaken,
  createAppointment,
  cancelAppointment,
} = require('../models/Appointment');

async function listAppointments(_req, res) {
  const appointments = await findAllAppointments();
  return res.json({ appointments });
}

async function getAvailability(req, res) {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ message: 'Informe a data para consultar disponibilidade.' });
  }

  const takenTimes = await findTakenTimesByDate(date);
  return res.json({ date, takenTimes });
}

async function createAppointmentController(req, res) {
  const { serviceId, date, time } = req.body;
  const { user } = req;

  const service = await findServiceById(serviceId);
  if (!service) {
    return res.status(404).json({ message: 'Serviço não encontrado.' });
  }

  const slotTaken = await isTimeSlotTaken({ date, time });
  if (slotTaken) {
    return res.status(409).json({ message: 'Este horário já está ocupado. Escolha outro.' });
  }

  const appointment = await createAppointment({
    userId: user.id,
    serviceId,
    date,
    time,
  });

  return res.status(201).json({ appointment });
}

async function cancelAppointmentController(req, res) {
  const { id } = req.params;
  const appointment = await findAppointmentById(id);

  if (!appointment) {
    return res.status(404).json({ message: 'Agendamento não encontrado.' });
  }

  if (appointment.status === 'Cancelado') {
    return res.status(400).json({ message: 'Este agendamento já foi cancelado.' });
  }

  const cancelled = await cancelAppointment(id);
  return res.json({ appointment: cancelled });
}

module.exports = {
  listAppointments,
  getAvailability,
  createAppointment: createAppointmentController,
  cancelAppointment: cancelAppointmentController,
};
