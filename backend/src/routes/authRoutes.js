const express = require('express');
const { register, login, logout, refreshToken, forgotPassword, resetPassword } = require('../controllers/authController');
const { validateRequest } = require('../middlewares/validateRequest');
const { registerSchema, loginSchema, emailSchema, resetPasswordSchema, refreshTokenSchema } = require('../validators/authValidators');
const { uploadAvatar } = require('../config/upload');

const router = express.Router();

router.post('/register', uploadAvatar('avatar'), validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.post('/logout', validateRequest(refreshTokenSchema), logout);
router.post('/refresh-token', validateRequest(refreshTokenSchema), refreshToken);
router.post('/forgot-password', validateRequest(emailSchema), forgotPassword);
router.post('/reset-password', validateRequest(resetPasswordSchema), resetPassword);

module.exports = router;
