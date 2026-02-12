const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');

// Book appointment
router.post('/', appointmentController.bookAppointment);

// Get all appointments for a user
router.get('/user/:userId', appointmentController.getUserAppointments);

// Get all appointments for a vet
router.get('/vet/:vetId', appointmentController.getVetAppointments);

// Update appointment status
router.put('/status', appointmentController.updateAppointmentStatus);

// Cancel appointment
router.put('/cancel', appointmentController.cancelAppointment);

// Reschedule appointment
router.put('/reschedule', appointmentController.rescheduleAppointment);

// Delete appointment (only for pending status)
router.delete('/:appointmentId', appointmentController.deleteAppointment);

module.exports = router;
