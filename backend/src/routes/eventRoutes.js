const express = require('express');
const {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} = require('../controllers/eventController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.get('/', getUpcomingEvents);
router.get('/search', searchEvents);
router.post('/', requireAdmin, createEvent);
router.put('/:id', requireAdmin, updateEvent);
router.delete('/:id', requireAdmin, deleteEvent);
router.post('/:id/add-seats', requireAdmin, addSeats);

module.exports = router;
