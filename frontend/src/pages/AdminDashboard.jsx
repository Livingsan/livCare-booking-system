import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({});
    const [users, setUsers] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editUser, setEditUser] = useState(null);
    const [editForm, setEditForm] = useState({});

    const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const headers = { Authorization: `Bearer ${user.token}` };

    const fetchStats = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/admin/stats`, { headers });
            setStats(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchUsers = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/admin/users`, { headers });
            setUsers(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchAppointments = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/admin/appointments`, { headers });
            setAppointments(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            await Promise.all([fetchStats(), fetchUsers(), fetchAppointments()]);
            setLoading(false);
        };
        loadData();
    }, [user]);

    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await axios.delete(`${API_URL}/admin/users/${id}`, { headers });
            fetchUsers();
            fetchStats();
        } catch (err) {
            console.error(err);
        }
    };

    const updateRole = async (id, role) => {
        try {
            await axios.put(`${API_URL}/admin/users/${id}/role`, { role }, { headers });
            fetchUsers();
            fetchStats();
        } catch (err) {
            console.error(err);
        }
    };

    const toggleDoctorApproval = async (id, isApproved) => {
        try {
            await axios.put(`${API_URL}/admin/doctors/${id}/approval`, { isApproved }, { headers });
            fetchUsers();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to update approval status');
        }
    };

    const openEditModal = (u) => {
        setEditUser(u);
        setEditForm({
            name: u.name || '',
            email: u.email || '',
            role: u.role || 'patient',
            isApproved: u.isApproved !== false,
            specialization: u.specialization || '',
            experience: u.experience || '',
            feesPerConsultation: u.feesPerConsultation || '',
            availableDays: u.availableDays || [],
            availableSlots: u.availableSlots ? u.availableSlots.join(', ') : '',
            qualifications: u.qualifications || '',
            about: u.about || '',
            expertise: u.expertise ? u.expertise.join(', ') : ''
        });
    };

    const handleEditChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === 'availableDays') {
            const days = editForm.availableDays || [];
            if (checked) {
                setEditForm({ ...editForm, availableDays: [...days, value] });
            } else {
                setEditForm({ ...editForm, availableDays: days.filter(d => d !== value) });
            }
        } else if (type === 'checkbox') {
            setEditForm({ ...editForm, [name]: checked });
        } else {
            setEditForm({ ...editForm, [name]: value });
        }
    };

    const saveUserEdit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...editForm };
            if (payload.role === 'doctor') {
                if (typeof payload.availableSlots === 'string') {
                    payload.availableSlots = payload.availableSlots.split(',').map(s => s.trim()).filter(s => s);
                }
                if (typeof payload.expertise === 'string') {
                    payload.expertise = payload.expertise.split(',').map(s => s.trim()).filter(s => s);
                }
            }
            await axios.put(`${API_URL}/admin/users/${editUser._id}`, payload, { headers });
            if (payload.role !== editUser.role) {
                await axios.put(`${API_URL}/admin/users/${editUser._id}/role`, { role: payload.role }, { headers });
            }
            setEditUser(null);
            fetchUsers();
            fetchStats();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to update user');
        }
    };

    const deleteAppointment = async (id) => {
        if (!window.confirm('Are you sure you want to delete this appointment?')) return;
        try {
            await axios.delete(`${API_URL}/admin/appointments/${id}`, { headers });
            fetchAppointments();
            fetchStats();
        } catch (err) {
            console.error(err);
        }
    };

    const updateAppointmentStatus = async (id, status) => {
        try {
            await axios.put(`${API_URL}/appointments/${id}/status`, { status }, { headers });
            fetchAppointments();
            fetchStats();
        } catch (err) {
            console.error(err);
        }
    };

    const getBadgeClass = (status) => `badge badge-${status}`;

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <button className={`sidebar-link ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>📊 Overview</button>
                <button className={`sidebar-link ${activeTab === 'revenue' ? 'active' : ''}`} onClick={() => setActiveTab('revenue')}>💰 Revenue</button>
                <button className={`sidebar-link ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👥 Users</button>
                <button className={`sidebar-link ${activeTab === 'appointments' ? 'active' : ''}`} onClick={() => setActiveTab('appointments')}>📅 Appointments</button>
            </aside>
            <main className="dashboard-content">
                <div className="dashboard-header">
                    <h2>Admin Panel 🔧</h2>
                    <p>System-wide management and analytics</p>
                </div>

                {/* ——— OVERVIEW TAB ——— */}
                {activeTab === 'overview' && (
                    <>
                        <div className="stats-grid">
                            <div className="card stat-card" style={{ background: 'linear-gradient(135deg, #2563EB 0%, #14B8A6 100%)', color: '#fff', border: 'none' }}>
                                <div className="stat-number" style={{ color: '#fff', WebkitTextFillColor: '#fff', background: 'none' }}>Rs {stats.totalRevenue || 0}</div>
                                <div className="stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Total Revenue</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{stats.totalUsers || 0}</div>
                                <div className="stat-label">Patients</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{stats.totalDoctors || 0}</div>
                                <div className="stat-label">Doctors</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number">{stats.totalAppointments || 0}</div>
                                <div className="stat-label">Total Appointments</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number" style={{ color: '#F59E0B' }}>{stats.pendingAppointments || 0}</div>
                                <div className="stat-label">Pending Appts</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number" style={{ color: '#10B981' }}>{stats.completedAppointments || 0}</div>
                                <div className="stat-label">Completed Appts</div>
                            </div>
                            <div className="card stat-card">
                                <div className="stat-number" style={{ color: '#EF4444' }}>{stats.cancelledAppointments || 0}</div>
                                <div className="stat-label">Cancelled Appts</div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'revenue' && (
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ color: 'var(--text-primary)', fontWeight: 700 }}>Revenue Breakdown</h2>
                            <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 700, fontSize: '1.1rem' }}>
                                Total: Rs {stats.totalRevenue || 0}
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Doctor</th>
                                        <th>Patient</th>
                                        <th>Payment Method</th>
                                        <th style={{ textAlign: 'right' }}>Fee (Rs)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.filter(a => a.status === 'completed').map(apt => (
                                        <tr key={apt._id}>
                                            <td>{new Date(apt.date).toLocaleDateString()}</td>
                                            <td style={{ fontWeight: 600 }}>Dr. {apt.doctorId?.name}</td>
                                            <td>{apt.patientFullName || apt.userId?.name}</td>
                                            <td style={{ textTransform: 'capitalize' }}>
                                                <span className={`badge ${apt.paymentMethod === 'online' ? 'badge-patient' : apt.paymentMethod === 'card' ? 'badge-admin' : 'badge-doctor'}`}>
                                                    {apt.paymentMethod || 'cash'}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--primary)' }}>
                                                Rs {apt.consultationFee || apt.doctorId?.feesPerConsultation || 0}
                                            </td>
                                        </tr>
                                    ))}
                                    {appointments.filter(a => a.status === 'completed').length === 0 && (
                                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No completed appointments yet</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ——— USERS TAB ——— */}
                {activeTab === 'users' && (
                    <>
                        <h3 style={{ marginBottom: 'var(--space-md)' }}>All Users ({users.length})</h3>
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Joined</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr key={u._id}>
                                            <td>{u.name}</td>
                                            <td>{u.email}</td>
                                            <td>
                                                <span className={getBadgeClass(u.role)}>{u.role}</span>
                                                {u.role === 'doctor' && (
                                                    <span className={`badge ${u.isApproved !== false ? 'badge-approved' : 'badge-pending'}`} style={{ marginLeft: '6px' }}>
                                                        {u.isApproved !== false ? 'Verified' : 'Pending'}
                                                    </span>
                                                )}
                                            </td>
                                            <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                    {u.role === 'doctor' && (
                                                        <button 
                                                            className={`btn btn-sm ${u.isApproved === false ? 'btn-accent' : 'btn-outline'}`}
                                                            onClick={() => toggleDoctorApproval(u._id, u.isApproved === false)}
                                                            title={u.isApproved === false ? "Approve Doctor" : "Suspend Doctor"}
                                                        >
                                                            {u.isApproved === false ? 'Approve' : 'Suspend'}
                                                        </button>
                                                    )}
                                                    {u.role !== 'admin' && (
                                                        <>
                                                            <button className="btn btn-outline btn-sm" onClick={() => openEditModal(u)}>Edit</button>
                                                            <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u._id)}>Delete</button>
                                                        </>
                                                    )}
                                                    {u.role === 'admin' && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Protected</span>}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* ——— APPOINTMENTS TAB ——— */}
                {activeTab === 'appointments' && (
                    <>
                        <h3 style={{ marginBottom: 'var(--space-md)' }}>All Appointments ({appointments.length})</h3>
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Doctor</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map((apt) => (
                                        <tr key={apt._id}>
                                            <td>{apt.userId?.name || 'N/A'}</td>
                                            <td>Dr. {apt.doctorId?.name || 'N/A'}</td>
                                            <td>{apt.date}</td>
                                            <td>{apt.time}</td>
                                            <td><span className={getBadgeClass(apt.status)}>{apt.status}</span></td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                    {apt.status === 'pending' && (
                                                        <>
                                                            <button className="btn btn-accent btn-sm" onClick={() => updateAppointmentStatus(apt._id, 'approved')}>Approve</button>
                                                            <button className="btn btn-danger btn-sm" onClick={() => updateAppointmentStatus(apt._id, 'cancelled')}>Reject</button>
                                                        </>
                                                    )}
                                                    <button className="btn btn-danger btn-sm" onClick={() => deleteAppointment(apt._id)}>🗑️</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </main>

            {/* Edit User Modal */}
            {editUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
                    <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontWeight: 700 }}>Edit User: {editUser.name}</h3>
                        <form onSubmit={saveUserEdit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input type="text" name="name" className="form-input" value={editForm.name} onChange={handleEditChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email Address</label>
                                    <input type="email" name="email" className="form-input" value={editForm.email} onChange={handleEditChange} required />
                                </div>
                            </div>
                            
                            <div className="form-group">
                                <label className="form-label">Role</label>
                                <select name="role" className="form-select" value={editForm.role} onChange={handleEditChange}>
                                    <option value="patient">Patient</option>
                                    <option value="doctor">Doctor</option>
                                </select>
                            </div>

                            {editForm.role === 'doctor' && (
                                <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-glass)', marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>Doctor Details</h4>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: editForm.isApproved ? 'var(--primary)' : 'var(--text-muted)' }}>
                                            <input 
                                                type="checkbox" 
                                                name="isApproved" 
                                                checked={Boolean(editForm.isApproved)} 
                                                onChange={handleEditChange} 
                                            />
                                            <span>Verified / Approved</span>
                                        </label>
                                    </div>
                                    
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div className="form-group">
                                            <label className="form-label">Specialization</label>
                                            <input type="text" name="specialization" className="form-input" value={editForm.specialization} onChange={handleEditChange} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Qualifications</label>
                                            <input type="text" name="qualifications" className="form-input" placeholder="e.g. MBBS, MD" value={editForm.qualifications} onChange={handleEditChange} />
                                        </div>
                                    </div>
                                    
                                    <div className="form-group">
                                        <label className="form-label">Areas of Expertise</label>
                                        <input type="text" name="expertise" className="form-input" placeholder="Comma separated, e.g. Heart Surgery, ECG" value={editForm.expertise} onChange={handleEditChange} />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">About Doctor</label>
                                        <textarea name="about" className="form-input" rows="3" placeholder="Brief professional biography..." value={editForm.about} onChange={handleEditChange} style={{ resize: 'vertical' }}></textarea>
                                    </div>
                                    
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div className="form-group">
                                            <label className="form-label">Experience (Years)</label>
                                            <input type="number" name="experience" className="form-input" value={editForm.experience} onChange={handleEditChange} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Consultation Fee (Rs)</label>
                                            <input type="number" name="feesPerConsultation" className="form-input" value={editForm.feesPerConsultation} onChange={handleEditChange} />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Available Days</label>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
                                            {DAYS.map(day => (
                                                <label key={day} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                                                    <input 
                                                        type="checkbox" 
                                                        name="availableDays" 
                                                        value={day} 
                                                        checked={editForm.availableDays?.includes(day)} 
                                                        onChange={handleEditChange}
                                                    />
                                                    {day.slice(0,3)}
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Available Time Slots</label>
                                        <input 
                                            type="text" 
                                            name="availableSlots" 
                                            className="form-input" 
                                            placeholder="e.g. 09:00 AM, 10:30 AM, 02:00 PM" 
                                            value={editForm.availableSlots} 
                                            onChange={handleEditChange} 
                                        />
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Comma separated slots</p>
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-outline" onClick={() => setEditUser(null)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
