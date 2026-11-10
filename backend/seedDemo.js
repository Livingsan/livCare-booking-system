const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

// Prevent seeding in production
if (process.env.NODE_ENV === 'production') {
    console.error('⛔ Seeding is disabled in production environments.');
    process.exit(1);
}

const seedUsers = async () => {
    // Validate required env vars BEFORE opening any DB connection
    const demoPassword = process.env.DEMO_USER_PASSWORD;
    if (!demoPassword) {
        console.error('❌ Error: DEMO_USER_PASSWORD environment variable is required to run the demo seeder.');
        console.error('Please define DEMO_USER_PASSWORD in your backend/.env file before running this script.');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/doctor_booking');
        console.log('Connected to MongoDB for development demo seeding...');

        const demoAccounts = [
            {
                name: 'System Administrator',
                email: process.env.DEMO_ADMIN_EMAIL || 'admin@livcare.local',
                password: demoPassword,
                role: 'admin',
                isApproved: true
            },
            {
                name: 'Dr. Sarah Mitchell',
                email: process.env.DEMO_DOCTOR_EMAIL || 'doctor@livcare.local',
                password: demoPassword,
                role: 'doctor',
                isApproved: true,
                specialization: 'Cardiologist',
                qualifications: 'MBBS, MD (Cardiology)',
                about: 'Senior Cardiologist with 10+ years of experience in clinical cardiology and heart wellness.',
                expertise: ['Heart Rhythm', 'ECG Analysis', 'Hypertension'],
                experience: 10,
                feesPerConsultation: 500,
                availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                availableSlots: ['09:00 AM', '10:30 AM', '02:00 PM', '04:30 PM']
            },
            {
                name: 'John Patient',
                email: process.env.DEMO_PATIENT_EMAIL || 'patient@livcare.local',
                password: demoPassword,
                role: 'patient',
                isApproved: true,
                bloodGroup: 'O+',
                age: 28,
                gender: 'Male',
                phone: '9876543210'
            }
        ];

        for (const account of demoAccounts) {
            const existing = await User.findOne({ email: account.email });
            if (existing) {
                console.log(`ℹ️ Account already exists: ${account.email} (${account.role})`);
            } else {
                await User.create(account);
                console.log(`✅ Created demo account: ${account.email} | Role: ${account.role}`);
            }
        }

        console.log('\n🎉 Demo seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error.message);
        process.exit(1);
    }
};

seedUsers();
