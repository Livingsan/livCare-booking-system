const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['patient', 'doctor', 'admin'],
        default: 'patient'
    },
    isApproved: {
        type: Boolean,
        default: function() {
            return this.role !== 'doctor';
        }
    },
    // Doctor specific fields
    specialization: {
        type: String,
        required: function() { return this.role === 'doctor'; }
    },
    qualifications: { type: String },
    about: { type: String },
    expertise: [{ type: String }],
    experience: { type: Number },
    feesPerConsultation: { type: Number },
    availableDays: [{ type: String }],
    availableSlots: [{ type: String }],
    ratings: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    // Patient specific fields
    bloodGroup: { type: String },
    age: { type: Number },
    gender: { type: String },
    phone: { type: String }
}, {
    timestamps: true
});

// Password hashing middleware
userSchema.pre('save', async function() {
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
