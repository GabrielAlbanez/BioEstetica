const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(3, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha inválida'),
});

const emailSchema = z.object({
  email: z.string().email('E-mail inválido'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token inválido'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Token inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

module.exports = { registerSchema, loginSchema, emailSchema, refreshTokenSchema, resetPasswordSchema };
