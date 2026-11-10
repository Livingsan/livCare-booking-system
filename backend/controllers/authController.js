const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password, role, specialization, experience, feesPerConsultation, bloodGroup } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Restrict role: public registration can only create 'patient' or 'doctor'
        const assignedRole = role === 'doctor' ? 'doctor' : 'patient';
        // Doctors start unapproved and require admin approval; patients are approved immediately
        const isApproved = assignedRole !== 'doctor';

        const user = await User.create({
            name,
            email,
            password,
            role: assignedRole,
            isApproved,
            specialization: assignedRole === 'doctor' ? specialization : undefined,
            experience: assignedRole === 'doctor' ? experience : undefined,
            feesPerConsultation: assignedRole === 'doctor' ? feesPerConsultation : undefined,
            bloodGroup: assignedRole === 'patient' ? bloodGroup : undefined
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isApproved: user.isApproved,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isApproved: user.isApproved ?? true,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        if (req.body.bloodGroup !== undefined) user.bloodGroup = req.body.bloodGroup;
        if (req.body.specialization !== undefined) user.specialization = req.body.specialization;
        if (req.body.experience !== undefined) user.experience = req.body.experience;
        if (req.body.feesPerConsultation !== undefined) user.feesPerConsultation = req.body.feesPerConsultation;

        // Only update password if provided
        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            bloodGroup: updatedUser.bloodGroup,
            specialization: updatedUser.specialization,
            experience: updatedUser.experience,
            feesPerConsultation: updatedUser.feesPerConsultation,
            token: generateToken(updatedUser._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, authUser, updateProfile };
