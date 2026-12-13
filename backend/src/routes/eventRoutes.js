const express = require('express');
const { createEvent } = require('../controllers/eventController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.post('/', requireAdmin, createEvent);

module.exports = router;
