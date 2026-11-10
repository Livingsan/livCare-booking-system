const express = require('express');
const router = express.Router();
const { getAllUsers, deleteUser, updateUserRole, updateUserDetails, getAllAppointments, deleteAppointment, getDashboardStats, toggleDoctorApproval } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/stats', protect, admin, getDashboardStats);
router.get('/users', protect, admin, getAllUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.put('/users/:id/role', protect, admin, updateUserRole);
router.put('/users/:id', protect, admin, updateUserDetails);
router.put('/doctors/:id/approval', protect, admin, toggleDoctorApproval);
router.get('/appointments', protect, admin, getAllAppointments);
router.delete('/appointments/:id', protect, admin, deleteAppointment);

module.exports = router;
