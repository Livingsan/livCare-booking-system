import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const PatientDashboard = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('appointments');

    // Profile edit state
    const [profileMsg, setProfileMsg] = useState('');
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        bloodGroup: user?.bloodGroup || '',
        password: '',
        confirmPassword: '',
    });

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/appointments`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setAppointments(data);
            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };
        fetchAppointments();
    }, [user]);

    const handleProfileChange = (e) => {
        setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
    };

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setProfileMsg('');
        if (profileForm.password && profileForm.password !== profileForm.confirmPassword) {
            return setProfileMsg('error:Passwords do not match.');
        }
        setProfileLoading(true);
        try {
            const payload = { name: profileForm.name, email: profileForm.email, bloodGroup: profileForm.bloodGroup };
            if (profileForm.password) payload.password = profileForm.password;
            await axios.put(`${API_URL}/auth/profile`, payload, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setProfileMsg('success:Profile updated successfully!');
            setProfileForm(p => ({ ...p, password: '', confirmPassword: '' }));
        } catch (err) {
            setProfileMsg('error:' + (err.response?.data?.message || 'Failed to update profile.'));
        }
        setProfileLoading(false);
    };

    const getBadgeClass = (status) => `badge badge-${status}`;

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <button
                    className={`sidebar-link ${activeTab === 'appointments' ? 'active' : ''}`}
                    onClick={() => setActiveTab('appointments')}
                >
                    My Appointments
                </button>
                <button
                    className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    My Profile
                </button>
            </aside>

            <main className="dashboard-content">
                <div className="dashboard-header">
                    <h2>Welcome, {user.name}</h2>
                    <p>{activeTab === 'appointments' ? 'Manage your appointments' : 'View and edit your profile'}</p>
                </div>

                {/* AI Banner */}
                {activeTab === 'appointments' && (
                    <>
                        <div style={{
                            marginBottom: '2rem',
                            padding: '1.25rem 1.5rem',
                            background: 'linear-gradient(135deg, #EFF6FF, #F0FDFA)',
                            border: '1px solid rgba(37, 99, 235, 0.2)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem',
                        }}>
                            <div>
                                <h3 style={{ color: 'var(--primary)', marginBottom: '0.25rem', fontSize: '1rem', fontWeight: 700 }}>
                                    Not sure which doctor to see?
                                </h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                    Our AI Assistant analyzes your symptoms and recommends the right specialist.
                                </p>
                            </div>
                            <a href="/ai-symptom-checker" className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }}>
                                Try AI Assistant
                            </a>
                        </div>

                        {/* Stats */}
                        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                            <div className="card stat-card">
                                <div className="stat-number">{appointments.length}</div>
                                <div className="stat-label">Total Bookings</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{appointments.filter(a => a.status === 'pending').length}</div>
                                <div className="stat-label">Pending</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{appointments.filter(a => a.status === 'approved').length}</div>
                                <div className="stat-label">Approved</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{appointments.filter(a => a.status === 'completed').length}</div>
                                <div className="stat-label">Completed</div>
                            </div>
                        </div>

                        <h3 style={{ marginBottom: 'var(--space-md)', fontWeight: 700 }}>Appointment History</h3>
                        {appointments.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: '2.5rem', border: '1px dashed var(--border-glass)' }}>
                                <p style={{ color: 'var(--text-secondary)' }}>No appointments yet. Browse our doctors and book your first appointment!</p>
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Doctor</th>
                                            <th>Specialization</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appointments.map((apt) => (
                                            <tr key={apt._id}>
                                                <td>Dr. {apt.doctorId?.name || 'N/A'}</td>
                                                <td>{apt.doctorId?.specialization || 'N/A'}</td>
                                                <td>{apt.date}</td>
                                                <td>{apt.time}</td>
                                                <td><span className={getBadgeClass(apt.status)}>{apt.status}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="card" style={{ maxWidth: '540px' }}>
                        <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Edit Profile</h3>

                        {profileMsg && (
                            <div className={`alert ${profileMsg.startsWith('success') ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: '1rem' }}>
                                {profileMsg.split(':')[1]}
                            </div>
                        )}

                        <form onSubmit={handleProfileSave}>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    className="form-input"
                                    value={profileForm.name}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-input"
                                    value={profileForm.email}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Blood Group</label>
                                <select name="bloodGroup" className="form-select" value={profileForm.bloodGroup} onChange={handleProfileChange}>
                                    <option value="">Select</option>
                                    <option>A+</option><option>A-</option>
                                    <option>B+</option><option>B-</option>
                                    <option>O+</option><option>O-</option>
                                    <option>AB+</option><option>AB-</option>
                                </select>
                            </div>
                            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Leave password fields blank to keep your current password.</p>
                                <div className="form-group">
                                    <label className="form-label">New Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        className="form-input"
                                        placeholder="Enter new password"
                                        value={profileForm.password}
                                        onChange={handleProfileChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Confirm New Password</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        className="form-input"
                                        placeholder="Confirm new password"
                                        value={profileForm.confirmPassword}
                                        onChange={handleProfileChange}
                                    />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={profileLoading}>
                                {profileLoading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
};

export default PatientDashboard;
