const express = require('express');
const { listServices } = require('../controllers/serviceController');
const { authMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.get('/', listServices);

module.exports = router;
