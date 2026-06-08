const express = require('express');
const {
  listAppointments,
  getAvailability,
  createAppointment,
  cancelAppointment,
} = require('../controllers/appointmentController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { validateRequest } = require('../middlewares/validateRequest');
const { createAppointmentSchema, availabilityQuerySchema } = require('../validators/appointmentValidators');

const router = express.Router();

router.use(authMiddleware);
router.get('/', listAppointments);
router.get('/availability', (req, res, next) => {
  try {
    availabilityQuerySchema.parse(req.query);
    next();
  } catch (error) {
    return res.status(400).json({ message: error.errors?.[0]?.message || 'Dados inválidos' });
  }
}, getAvailability);
router.post('/', validateRequest(createAppointmentSchema), createAppointment);
router.patch('/:id/cancel', cancelAppointment);

module.exports = router;
