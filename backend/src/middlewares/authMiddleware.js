const jwt = require('jsonwebtoken');
const { findUserById } = require('../models/User');

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Token de acesso não fornecido' });

  const token = authHeader.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await findUserById(decoded.sub);
    if (!user) return res.status(401).json({ message: 'Usuário não encontrado' });

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token de acesso inválido ou expirado' });
  }
}

module.exports = { authMiddleware };
