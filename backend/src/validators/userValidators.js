const { z } = require('zod');

const profileUpdateSchema = z.object({
  name: z.string().min(3, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido'),
});

module.exports = { profileUpdateSchema };
