const User = require('../models/User');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
    try {
        // Only return doctors who have been approved by admin
        const doctors = await User.find({ role: 'doctor', isApproved: { $ne: false } }).select('-password');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res) => {
    try {
        const doctor = await User.findById(req.params.id).select('-password');
        
        if (doctor && doctor.role === 'doctor' && doctor.isApproved !== false) {
            res.json(doctor);
        } else {
            res.status(404).json({ message: 'Doctor not found or pending approval' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const Review = require('../models/Review');

// @desc    Get reviews for a doctor
// @route   GET /api/doctors/:id/reviews
// @access  Public
const getDoctorReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ doctor: req.params.id })
            .populate('patient', 'name')
            .sort('-createdAt');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new review
// @route   POST /api/doctors/:id/reviews
// @access  Private (Patient only)
const createDoctorReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const doctorId = req.params.id;

        const doctor = await User.findById(doctorId);
        if (!doctor || doctor.role !== 'doctor') {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        const review = new Review({
            doctor: doctorId,
            patient: req.user._id,
            rating: Number(rating),
            comment,
        });

        await review.save();

        // Update doctor ratings
        const reviews = await Review.find({ doctor: doctorId });
        doctor.reviewCount = reviews.length;
        doctor.ratings = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
        await doctor.save();

        res.status(201).json({ message: 'Review added successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDoctors, getDoctorById, getDoctorReviews, createDoctorReview };
