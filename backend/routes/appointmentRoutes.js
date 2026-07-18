const express = require('express');
const router = express.Router();
const { createAppointment, getMyAppointments, updateAppointmentStatus, getBookedSlots } = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/booked', protect, getBookedSlots);

router.route('/')
    .post(protect, createAppointment)
    .get(protect, getMyAppointments);

router.route('/:id/status')
    .put(protect, updateAppointmentStatus);

module.exports = router;
