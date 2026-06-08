const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, uniqueName);
  },
});

function imageFileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const error = new Error('INVALID_FILE_TYPE');
    error.status = 400;
    return cb(error);
  }
  cb(null, true);
}

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: imageFileFilter,
});

function uploadAvatar(fieldName = 'avatar') {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (!err) return next();

      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'A imagem deve ter no máximo 2 MB.' });
        }
        return res.status(400).json({ message: 'Erro no upload da imagem.' });
      }

      if (err.message === 'INVALID_FILE_TYPE') {
        return res.status(400).json({
          message: 'Apenas imagens JPEG, PNG, WebP ou GIF são permitidas.',
        });
      }

      return next(err);
    });
  };
}

function getAvatarPublicPath(filename) {
  return `/uploads/${filename}`;
}

function resolveAvatarFilePath(avatarUrl) {
  if (!avatarUrl || !avatarUrl.startsWith('/uploads/')) return null;
  const filename = path.basename(avatarUrl);
  return path.join(UPLOADS_DIR, filename);
}

function deleteAvatarFile(avatarUrl) {
  const filePath = resolveAvatarFilePath(avatarUrl);
  if (!filePath || !fs.existsSync(filePath)) return;
  fs.unlinkSync(filePath);
}

module.exports = {
  UPLOADS_DIR,
  uploadAvatar,
  getAvatarPublicPath,
  deleteAvatarFile,
};
