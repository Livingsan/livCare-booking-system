const Appointment = require('../models/Appointment');
const User = require('../models/User');

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private (Patient/Doctor)
const createAppointment = async (req, res) => {
    const { doctorId, date, time, reason, symptoms, patientFullName, patientAge, patientGender, patientPhone, patientEmail, paymentMethod, consultationFee } = req.body;

    try {
        // Double booking prevention check
        const existing = await Appointment.findOne({ doctorId, date, time, status: { $in: ['pending', 'approved'] } });
        if (existing) {
            return res.status(400).json({ message: 'This time slot has already been booked. Please choose another.' });
        }

        const appointment = new Appointment({
            userId: req.user._id,
            doctorId,
            date,
            time,
            reason,
            symptoms,
            patientFullName,
            patientAge,
            patientGender,
            patientPhone,
            patientEmail,
            paymentMethod,
            consultationFee
        });

        const createdAppointment = await appointment.save();
        res.status(201).json(createdAppointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get booked slots for a specific doctor on a specific date
// @route   GET /api/appointments/booked
// @access  Private (Patient)
const getBookedSlots = async (req, res) => {
    const { doctorId, date } = req.query;
    try {
        const appointments = await Appointment.find({ doctorId, date, status: { $in: ['pending', 'approved'] } });
        const bookedSlots = appointments.map(a => a.time);
        res.json(bookedSlots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user appointments
// @route   GET /api/appointments
// @access  Private
const getMyAppointments = async (req, res) => {
    try {
        let appointments;
        if (req.user.role === 'patient') {
            appointments = await Appointment.find({ userId: req.user._id }).populate('doctorId', 'name specialization');
        } else if (req.user.role === 'doctor') {
            appointments = await Appointment.find({ doctorId: req.user._id }).populate('userId', 'name email');
        } else if (req.user.role === 'admin') {
            appointments = await Appointment.find({}).populate('userId', 'name').populate('doctorId', 'name specialization');
        }
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor or Admin)
const updateAppointmentStatus = async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['pending', 'approved', 'cancelled', 'completed'];

    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: `Invalid status. Allowed values: ${validStatuses.join(', ')}` });
    }

    try {
        const appointment = await Appointment.findById(req.params.id);

        if (appointment) {
            const isAssignedDoctor = req.user.role === 'doctor' && appointment.doctorId.toString() === req.user._id.toString();
            const isAdmin = req.user.role === 'admin';

            if (isAdmin || isAssignedDoctor) {
                appointment.status = status;
                const updatedAppointment = await appointment.save();
                res.json(updatedAppointment);
            } else {
                res.status(403).json({ message: 'Not authorized to update this appointment' });
            }
        } else {
            res.status(404).json({ message: 'Appointment not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createAppointment, getMyAppointments, updateAppointmentStatus, getBookedSlots };
