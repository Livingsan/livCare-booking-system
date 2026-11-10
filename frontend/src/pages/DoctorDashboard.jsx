import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const DoctorDashboard = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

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

    useEffect(() => {
        fetchAppointments();
    }, [user]);

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`${API_URL}/appointments/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchAppointments();
        } catch (err) {
            console.error(err);
        }
    };

    const [risks, setRisks] = useState({});
    const [loadingRisk, setLoadingRisk] = useState({});

    const checkRisk = async (apt) => {
        setLoadingRisk(prev => ({ ...prev, [apt._id]: true }));
        try {
            const { data } = await axios.post(`${API_URL}/ai/predict-no-show`, {
                date: apt.date,
                time: apt.time,
                reason: apt.reason,
                patientAge: 'Unknown'
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setRisks(prev => ({ ...prev, [apt._id]: data }));
        } catch (err) {
            console.error('AI Error:', err);
            setRisks(prev => ({ ...prev, [apt._id]: { riskLevel: 'Error', reasoning: 'Could not fetch prediction.' } }));
        }
        setLoadingRisk(prev => ({ ...prev, [apt._id]: false }));
    };

    const [activeTab, setActiveTab] = useState('appointments');
    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        specialization: user?.specialization || '',
        experience: user?.experience || '',
        feesPerConsultation: user?.feesPerConsultation || '',
        password: '',
        confirmPassword: '',
    });
    const [profileMsg, setProfileMsg] = useState('');
    const [profileSaving, setProfileSaving] = useState(false);

    const handleProfileChange = (e) => setProfileForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setProfileMsg('');
        if (profileForm.password && profileForm.password !== profileForm.confirmPassword) {
            return setProfileMsg('error:Passwords do not match.');
        }
        setProfileSaving(true);
        try {
            const payload = {
                name: profileForm.name,
                email: profileForm.email,
                specialization: profileForm.specialization,
                experience: profileForm.experience,
                feesPerConsultation: profileForm.feesPerConsultation,
            };
            if (profileForm.password) payload.password = profileForm.password;
            await axios.put(`${API_URL}/auth/profile`, payload, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setProfileMsg('success:Profile updated successfully!');
            setProfileForm(p => ({ ...p, password: '', confirmPassword: '' }));
        } catch (err) {
            setProfileMsg('error:' + (err.response?.data?.message || 'Failed to update profile.'));
        }
        setProfileSaving(false);
    };

    const getBadgeClass = (status) => `badge badge-${status}`;

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <button className={`sidebar-link ${activeTab === 'appointments' ? 'active' : ''}`} onClick={() => setActiveTab('appointments')}>Appointments</button>
                <button className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>My Profile</button>
            </aside>
            <main className="dashboard-content">
                <div className="dashboard-header">
                    <h2>Doctor Dashboard</h2>
                    <p>Welcome back, Dr. {user.name}</p>
                </div>

                {user?.isApproved === false && (
                    <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid #F59E0B', color: '#B45309', padding: '1rem 1.25rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '1.4rem' }}>⏳</span>
                        <div>
                            <strong style={{ display: 'block', marginBottom: '2px' }}>Account Pending Verification</strong>
                            <span style={{ fontSize: '0.9rem' }}>Your doctor profile has been registered and is awaiting administrator approval. Protected doctor tools and booking requests will activate once approved.</span>
                        </div>
                    </div>
                )}

                {activeTab === 'appointments' && (
                    <>
                        <div className="stats-grid">
                            <div className="card stat-card">
                                <div className="stat-number">{appointments.length}</div>
                                <div className="stat-label">Total Requests</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{appointments.filter(a => a.status === 'pending').length}</div>
                                <div className="stat-label">Pending</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{appointments.filter(a => a.status === 'approved').length}</div>
                                <div className="stat-label">Approved</div>
                            </div>
                        </div>
                        <h3 style={{ marginBottom: 'var(--space-md)', fontWeight: 700 }}>Appointment Requests</h3>
                        {appointments.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: '2.5rem', border: '1px dashed var(--border-glass)' }}>
                                <p style={{ color: 'var(--text-secondary)' }}>No appointment requests yet.</p>
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Patient</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Reason</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appointments.map((apt) => (
                                            <tr key={apt._id}>
                                                <td>
                                                    {apt.userId?.name || 'N/A'}
                                                    {risks[apt._id] && (
                                                        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', padding: '0.5rem 0.75rem', background: '#EFF6FF', border: '1px solid rgba(37,99,235,0.2)', borderRadius: '6px', color: 'var(--text-primary)' }}>
                                                            <strong style={{ color: 'var(--primary)' }}>AI Risk: {risks[apt._id].riskLevel}</strong><br/>
                                                            <span style={{ color: 'var(--text-secondary)' }}>{risks[apt._id].reasoning}</span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td>{apt.date}</td>
                                                <td>{apt.time}</td>
                                                <td>{apt.reason || '—'}</td>
                                                <td><span className={getBadgeClass(apt.status)}>{apt.status}</span></td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                        {apt.status === 'pending' && (
                                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                                <button className="btn btn-accent btn-sm" onClick={() => updateStatus(apt._id, 'approved')}>Approve</button>
                                                                <button className="btn btn-danger btn-sm" onClick={() => updateStatus(apt._id, 'cancelled')}>Reject</button>
                                                            </div>
                                                        )}
                                                        {apt.status === 'approved' && (
                                                            <button className="btn btn-outline btn-sm" onClick={() => updateStatus(apt._id, 'completed')}>Complete</button>
                                                        )}
                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() => checkRisk(apt)}
                                                            disabled={loadingRisk[apt._id]}
                                                        >
                                                            {loadingRisk[apt._id] ? 'Analyzing...' : 'Predict No-Show'}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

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
                                <input type="text" name="name" className="form-input" value={profileForm.name} onChange={handleProfileChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <input type="email" name="email" className="form-input" value={profileForm.email} onChange={handleProfileChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Specialization</label>
                                <input type="text" name="specialization" className="form-input" value={profileForm.specialization} onChange={handleProfileChange} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Years of Experience</label>
                                    <input type="number" name="experience" className="form-input" value={profileForm.experience} onChange={handleProfileChange} />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Consultation Fee (Rs)</label>
                                    <input type="number" name="feesPerConsultation" className="form-input" value={profileForm.feesPerConsultation} onChange={handleProfileChange} />
                                </div>
                            </div>
                            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem', marginBottom: '1rem' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Leave password fields blank to keep your current password.</p>
                                <div className="form-group">
                                    <label className="form-label">New Password</label>
                                    <input type="password" name="password" className="form-input" placeholder="Enter new password" value={profileForm.password} onChange={handleProfileChange} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Confirm New Password</label>
                                    <input type="password" name="confirmPassword" className="form-input" placeholder="Confirm new password" value={profileForm.confirmPassword} onChange={handleProfileChange} />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={profileSaving}>
                                {profileSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DoctorDashboard;
