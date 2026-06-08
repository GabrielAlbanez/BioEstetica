const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const {
  createUser,
  findUserByEmail,
  findUserById,
  addRefreshToken,
  removeRefreshToken,
  findUserByRefreshToken,
  saveResetPasswordToken,
  findUserByResetToken,
  updatePassword,
} = require('../models/User');
const { signAccessToken, signRefreshToken } = require('../utils/jwt');
const { sendResetPasswordEmail } = require('../utils/email');
const { getAvatarPublicPath, deleteAvatarFile } = require('../config/upload');

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl || '',
    updatedAt: user.updatedAt?.getTime?.() ?? user.updatedAt,
  };
}

function buildUserResponse(user) {
  return {
    user: serializeUser(user),
    accessToken: signAccessToken(user.id),
    refreshToken: signRefreshToken(user.id),
  };
}

async function register(req, res) {
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await findUserByEmail(normalizedEmail);

  if (existing) {
    if (req.file) deleteAvatarFile(getAvatarPublicPath(req.file.filename));
    return res.status(409).json({ message: 'E-mail j? cadastrado' });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const avatarUrl = req.file ? getAvatarPublicPath(req.file.filename) : '';
  const newUser = await createUser({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    avatarUrl,
  });

  const response = buildUserResponse(newUser);
  await addRefreshToken(newUser.id, response.refreshToken);

  return res.status(201).json(response);
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await findUserByEmail(email.toLowerCase().trim());
  if (!user) return res.status(401).json({ message: 'E-mail ou senha inv?lidos' });

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) return res.status(401).json({ message: 'E-mail ou senha inv?lidos' });

  const response = buildUserResponse(user);
  await addRefreshToken(user.id, response.refreshToken);
  return res.json(response);
}

async function logout(req, res) {
  const { refreshToken } = req.body;
  const existing = await findUserByRefreshToken(refreshToken);
  if (existing) {
    await removeRefreshToken(existing.id, refreshToken);
  }
  return res.json({ message: 'Logout realizado com sucesso' });
}

async function refreshToken(req, res) {
  const { refreshToken } = req.body;
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await findUserById(decoded.sub);
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      return res.status(401).json({ message: 'Refresh token inv?lido' });
    }

    const newAccessToken = signAccessToken(user.id);
    const newRefreshToken = signRefreshToken(user.id);
    await removeRefreshToken(user.id, refreshToken);
    await addRefreshToken(user.id, newRefreshToken);

    return res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (error) {
    return res.status(401).json({ message: 'Refresh token inv?lido ou expirado' });
  }
}

async function forgotPassword(req, res) {
  const { email } = req.body;
  const user = await findUserByEmail(email.toLowerCase().trim());
  if (!user) return res.status(200).json({ message: 'Se o e-mail estiver cadastrado, enviaremos uma mensagem.' });

  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 1000 * 60 * 30);
  await saveResetPasswordToken(user.id, token, expires);

  await sendResetPasswordEmail({ email: user.email, name: user.name, token });
  return res.json({ message: 'Link de recupera??o enviado ao e-mail cadastrado.' });
}

async function resetPassword(req, res) {
  const { token, password } = req.body;
  const user = await findUserByResetToken(token);
  if (!user) return res.status(400).json({ message: 'Token inv?lido ou expirado' });

  const hashedPassword = await bcrypt.hash(password, 12);
  await updatePassword(user.id, hashedPassword);

  return res.json({ message: 'Senha redefinida com sucesso.' });
}

module.exports = { register, login, logout, refreshToken, forgotPassword, resetPassword };
