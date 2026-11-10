const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            await User.findByIdAndDelete(req.params.id);
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.role = req.body.role || user.role;
            const updatedUser = await user.save();
            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all appointments (admin)
// @route   GET /api/admin/appointments
// @access  Private/Admin
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({})
            .populate('userId', 'name email')
            .populate('doctorId', 'name specialization feesPerConsultation');
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete an appointment
// @route   DELETE /api/admin/appointments/:id
// @access  Private/Admin
const deleteAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (appointment) {
            await Appointment.findByIdAndDelete(req.params.id);
            res.json({ message: 'Appointment removed' });
        } else {
            res.status(404).json({ message: 'Appointment not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await User.countDocuments({ role: 'doctor' });
        const totalAppointments = await Appointment.countDocuments();
        const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
        const approvedAppointments = await Appointment.countDocuments({ status: 'approved' });
        const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
        const completedAppointments = await Appointment.countDocuments({ status: 'completed' });

        // Calculate Revenue from completed appointments (fallback to doctor fee for old records)
        const completedAptsData = await Appointment.find({ status: 'completed' }).populate('doctorId', 'feesPerConsultation');
        const totalRevenue = completedAptsData.reduce((acc, apt) => acc + (apt.consultationFee || (apt.doctorId ? apt.doctorId.feesPerConsultation : 0) || 0), 0);

        res.json({
            totalUsers,
            totalDoctors,
            totalAppointments,
            pendingAppointments,
            approvedAppointments,
            cancelledAppointments,
            completedAppointments,
            totalRevenue
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user details (Admin)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUserDetails = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            
            if (user.role === 'doctor') {
                if (req.body.specialization !== undefined) user.specialization = req.body.specialization;
                if (req.body.experience !== undefined) user.experience = req.body.experience;
                if (req.body.feesPerConsultation !== undefined) user.feesPerConsultation = req.body.feesPerConsultation;
                if (req.body.availableDays !== undefined) user.availableDays = req.body.availableDays;
                if (req.body.availableSlots !== undefined) user.availableSlots = req.body.availableSlots;
                if (req.body.qualifications !== undefined) user.qualifications = req.body.qualifications;
                if (req.body.about !== undefined) user.about = req.body.about;
                if (req.body.expertise !== undefined) user.expertise = req.body.expertise;
                if (req.body.isApproved !== undefined) user.isApproved = Boolean(req.body.isApproved);
            }

            const updatedUser = await user.save();
            res.json(updatedUser);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve or suspend a doctor account
// @route   PUT /api/admin/doctors/:id/approval
// @access  Private/Admin
const toggleDoctorApproval = async (req, res) => {
    try {
        const doctor = await User.findById(req.params.id);
        if (!doctor || doctor.role !== 'doctor') {
            return res.status(404).json({ message: 'Doctor not found' });
        }
        const { isApproved } = req.body;
        doctor.isApproved = typeof isApproved === 'boolean' ? isApproved : !doctor.isApproved;
        const updatedDoctor = await doctor.save();
        res.json({
            _id: updatedDoctor._id,
            name: updatedDoctor.name,
            email: updatedDoctor.email,
            role: updatedDoctor.role,
            isApproved: updatedDoctor.isApproved,
            message: `Doctor ${updatedDoctor.isApproved ? 'approved' : 'set to pending'}`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAllUsers, deleteUser, updateUserRole, updateUserDetails, getAllAppointments, deleteAppointment, getDashboardStats, toggleDoctorApproval };
