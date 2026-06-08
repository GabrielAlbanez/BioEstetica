const express = require('express');
const { getProfile, updateProfile } = require('../controllers/userController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { validateRequest } = require('../middlewares/validateRequest');
const { profileUpdateSchema } = require('../validators/userValidators');
const { uploadAvatar } = require('../config/upload');

const router = express.Router();

router.use(authMiddleware);
router.get('/profile', getProfile);
router.put('/profile', uploadAvatar('avatar'), validateRequest(profileUpdateSchema), updateProfile);

module.exports = router;
