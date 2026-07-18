import { useLocation, useNavigate, Link } from 'react-router-dom';

const BookingSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { appointment } = location.state || {};

    if (!appointment) {
        return (
            <div style={{ background: '#F1F5F9', minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <h2>No Booking Data Found</h2>
                    <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ marginTop: '1rem' }}>Go to Dashboard</button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ background: '#F1F5F9', minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '3rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                
                {/* Decorative header background */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '8px', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}></div>
                
                {/* Success Icon */}
                <div style={{ 
                    width: '80px', height: '80px', borderRadius: '50%', background: '#D1FAE5', color: '#10B981', 
                    fontSize: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                    margin: '0 auto 1.5rem auto', border: '4px solid #fff', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                }}>
                    ✓
                </div>

                <h1 style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1.8rem' }}>Booking Confirmed!</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.6' }}>
                    Your appointment has been successfully requested. The doctor will review and approve it shortly.
                </p>

                {/* Receipt Card */}
                <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '1.5rem', border: '1px dashed #CBD5E1', textAlign: 'left', marginBottom: '2rem' }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Appointment Details</h4>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Doctor</span>
                            <strong style={{ color: 'var(--text-primary)' }}>Dr. {appointment.doctorName}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Date</span>
                            <strong style={{ color: 'var(--text-primary)' }}>{new Date(appointment.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Time</span>
                            <strong style={{ color: 'var(--text-primary)' }}>{appointment.time}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Patient</span>
                            <strong style={{ color: 'var(--text-primary)' }}>{appointment.patientFullName}</strong>
                        </div>
                        
                        <div style={{ borderTop: '1px solid #E2E8F0', margin: '0.5rem 0' }}></div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Total Paid</span>
                            <strong style={{ color: '#10B981', fontSize: '1.2rem', fontWeight: 800 }}>Rs {appointment.fee}</strong>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                    <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.9rem' }}>
                        View My Appointments
                    </Link>
                    <Link to="/" className="btn btn-outline" style={{ padding: '0.9rem' }}>
                        Return to Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default BookingSuccess;
