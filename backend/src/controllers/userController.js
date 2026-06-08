const {
  updateProfile,
  findUserByEmail,
} = require('../models/User');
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

async function getProfile(req, res) {
  const { user } = req;
  return res.json({ user: serializeUser(user) });
}

async function updateProfileController(req, res) {
  const { user } = req;
  const { name, email } = req.body;

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await findUserByEmail(normalizedEmail);
  if (existing && existing.id !== user.id) {
    if (req.file) deleteAvatarFile(getAvatarPublicPath(req.file.filename));
    return res.status(409).json({ message: 'E-mail já está em uso por outra conta.' });
  }

  const avatarUrl = req.file ? getAvatarPublicPath(req.file.filename) : undefined;

  if (req.file && user.avatarUrl) {
    deleteAvatarFile(user.avatarUrl);
  }

  const updatedUser = await updateProfile(user.id, {
    name: name.trim(),
    email: normalizedEmail,
    avatarUrl,
  });

  return res.json({ user: serializeUser(updatedUser) });
}

module.exports = { getProfile, updateProfile: updateProfileController };
