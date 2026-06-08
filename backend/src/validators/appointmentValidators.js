const { z } = require('zod');

const createAppointmentSchema = z.object({
  serviceId: z.coerce.number().int().positive('Serviço inválido'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido'),
});

const availabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
});

module.exports = { createAppointmentSchema, availabilityQuerySchema };
