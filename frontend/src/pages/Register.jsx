import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', confirmPassword: '',
        role: 'patient', specialization: '', experience: '', feesPerConsultation: '', bloodGroup: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }
        if (formData.password.length < 6) {
            return setError('Password must be at least 6 characters');
        }

        setLoading(true);
        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
            };
            if (formData.role === 'doctor') {
                payload.specialization = formData.specialization;
                payload.experience = Number(formData.experience);
                payload.feesPerConsultation = Number(formData.feesPerConsultation);
            }
            if (formData.role === 'patient') {
                payload.bloodGroup = formData.bloodGroup;
            }
            const user = await register(payload);
            if (user.role === 'doctor') navigate('/doctor-dashboard');
            else navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        }
        setLoading(false);
    };

    return (
        <div className="auth-page">
            <div className="card auth-card" style={{ maxWidth: '520px' }}>
                <div className="card-header">
                    <h2 className="card-title">Create Account</h2>
                    <p className="card-subtitle">Join LivCare today</p>
                </div>
                {error && <div className="alert alert-error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input type="text" name="name" className="form-input" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" name="email" className="form-input" placeholder="you@example.com" value={formData.email} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">I am a</label>
                        <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                        </select>
                    </div>

                    {formData.role === 'doctor' && (
                        <>
                            <div className="form-group">
                                <label className="form-label">Specialization</label>
                                <input type="text" name="specialization" className="form-input" placeholder="e.g. Cardiologist" value={formData.specialization} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Years of Experience</label>
                                <input type="number" name="experience" className="form-input" placeholder="e.g. 5" value={formData.experience} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Consultation Fee (₹)</label>
                                <input type="number" name="feesPerConsultation" className="form-input" placeholder="e.g. 500" value={formData.feesPerConsultation} onChange={handleChange} />
                            </div>
                        </>
                    )}

                    {formData.role === 'patient' && (
                        <div className="form-group">
                            <label className="form-label">Blood Group (Optional)</label>
                            <select name="bloodGroup" className="form-select" value={formData.bloodGroup} onChange={handleChange}>
                                <option value="">Select</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                            </select>
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input type="password" name="password" className="form-input" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Confirm Password</label>
                        <input type="password" name="confirmPassword" className="form-input" placeholder="Re-enter password" value={formData.confirmPassword} onChange={handleChange} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>
                <div className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
