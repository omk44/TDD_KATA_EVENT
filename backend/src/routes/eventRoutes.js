const express = require('express');
const { createEvent, getUpcomingEvents } = require('../controllers/eventController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.get('/', getUpcomingEvents);
router.post('/', requireAdmin, createEvent);

module.exports = router;
