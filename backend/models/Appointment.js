const mongoose = require('mongoose');

const appointmentSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    date: {
        type: String, // Storing as YYYY-MM-DD string for simplicity
        required: true
    },
    time: {
        type: String, // Storing as HH:MM string limit
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'cancelled', 'completed'],
        default: 'pending'
    },
    reason: { type: String },
    symptoms: { type: String },
    // Patient info at time of booking
    patientFullName: { type: String },
    patientAge: { type: String },
    patientGender: { type: String },
    patientPhone: { type: String },
    patientEmail: { type: String },
    // Payment
    paymentMethod: { type: String, enum: ['cash', 'card', 'online'], default: 'cash' },
    consultationFee: { type: Number }
}, {
    timestamps: true
});

const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = Appointment;
