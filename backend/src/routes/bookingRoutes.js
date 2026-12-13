const express = require('express');
const { getMyBookings } = require('../controllers/bookingController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.get('/me', getMyBookings);

module.exports = router;
