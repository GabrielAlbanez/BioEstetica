function validateRequest(schema) {
  return (req, res, next) => {
    try {
      const payload = req.method === 'GET' ? req.query : req.body;
      schema.parse(payload);
      next();
    } catch (error) {
      return res.status(400).json({ message: error.errors?.[0]?.message || 'Dados inválidos' });
    }
  };
}

module.exports = { validateRequest };
