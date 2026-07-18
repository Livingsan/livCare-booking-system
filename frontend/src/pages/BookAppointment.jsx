import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const BookAppointment = () => {
    const { doctorId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [step, setStep] = useState(1); // 1: Visit info, 2: Patient info, 3: Payment
    const [bookedSlots, setBookedSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    const [form, setForm] = useState({
        date: '',
        time: '',
        reason: '',
        symptoms: '',
        // Patient info
        patientFullName: user?.name || '',
        patientAge: '',
        patientGender: '',
        patientPhone: '',
        patientEmail: user?.email || '',
        // Payment
        paymentMethod: 'cash',
    });

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        const fetchDoctor = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/doctors/${doctorId}`);
                setDoctor(data);
            } catch (err) {
                setError('Doctor not found');
            }
            setLoading(false);
        };
        fetchDoctor();
    }, [doctorId, user, navigate]);

    useEffect(() => {
        const fetchBookedSlots = async () => {
            if (!form.date || !doctorId || !user) return;
            setLoadingSlots(true);
            try {
                const { data } = await axios.get(`${API_URL}/appointments/booked?doctorId=${doctorId}&date=${form.date}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setBookedSlots(data);
            } catch (err) {
                console.error('Failed to fetch booked slots', err);
            }
            setLoadingSlots(false);
        };
        fetchBookedSlots();
    }, [form.date, doctorId, user]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleNextStep1 = (e) => {
        e.preventDefault();
        setError('');
        
        // Validate day of week
        if (doctor && doctor.availableDays && doctor.availableDays.length > 0) {
            const selectedDate = new Date(form.date);
            const dayOfWeek = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
            
            if (!doctor.availableDays.includes(dayOfWeek)) {
                return setError(`Dr. ${doctor.name} is not available on ${dayOfWeek}s. Please select a valid date (Available days: ${doctor.availableDays.join(', ')}).`);
            }
        }
        
        // Validate time slot
        if (doctor && doctor.availableSlots && doctor.availableSlots.length > 0) {
            if (!form.time) {
                return setError('Please select an available time slot.');
            }
        } else {
            return setError('No time slots available for this doctor. Please contact the clinic.');
        }

        setStep(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await axios.post(`${API_URL}/appointments`, {
                doctorId,
                date: form.date,
                time: form.time,
                reason: form.reason,
                symptoms: form.symptoms,
                patientFullName: form.patientFullName,
                patientAge: form.patientAge,
                patientGender: form.patientGender,
                patientPhone: form.patientPhone,
                patientEmail: form.patientEmail,
                paymentMethod: form.paymentMethod,
                consultationFee: doctor?.feesPerConsultation || 0,
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            
            // Navigate to professional success page
            navigate('/booking-success', {
                state: {
                    appointment: {
                        doctorName: doctor.name,
                        date: form.date,
                        time: form.time,
                        patientFullName: form.patientFullName,
                        fee: doctor?.feesPerConsultation || 0
                    }
                }
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book appointment');
            setSubmitting(false);
        }
    };

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    const steps = ['Visit Information', 'Patient Details', 'Review & Payment'];
    const fee = doctor?.feesPerConsultation || 0;
    
    // Filter out booked slots
    const availableTimeSlots = doctor?.availableSlots?.filter(slot => !bookedSlots.includes(slot)) || [];

    return (
        <div style={{ background: '#F1F5F9', minHeight: 'calc(100vh - 70px)', padding: '2rem' }}>
            <div style={{ maxWidth: '720px', margin: '0 auto' }}>

                {/* Doctor summary card */}
                {doctor && (
                    <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem' }}>
                        <div className="doctor-avatar" style={{ width: '60px', height: '60px', fontSize: '1.4rem', margin: 0, flexShrink: 0 }}>
                            {doctor.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '2px' }}>Dr. {doctor.name}</h3>
                            <span className="badge badge-doctor">{doctor.specialization}</span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Consultation Fee</p>
                            <p style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.3rem' }}>Rs {fee}</p>
                        </div>
                    </div>
                )}

                {/* Step progress */}
                <div style={{ display: 'flex', marginBottom: '2rem', gap: '0' }}>
                    {steps.map((label, idx) => {
                        const stepNum = idx + 1;
                        const done = step > stepNum;
                        const active = step === stepNum;
                        return (
                            <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                                {idx > 0 && (
                                    <div style={{ position: 'absolute', left: '-50%', top: '16px', width: '100%', height: '2px', background: done || active ? 'var(--primary)' : 'var(--border-glass)', zIndex: 0 }}></div>
                                )}
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    background: active || done ? 'var(--primary)' : '#fff',
                                    border: `2px solid ${active || done ? 'var(--primary)' : 'var(--border-glass)'}`,
                                    color: active || done ? '#fff' : 'var(--text-muted)',
                                    fontWeight: 700, fontSize: '0.85rem', zIndex: 1, position: 'relative'
                                }}>
                                    {done ? '✓' : stepNum}
                                </div>
                                <p style={{ fontSize: '0.75rem', marginTop: '0.4rem', color: active ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: active ? 600 : 400, textAlign: 'center' }}>{label}</p>
                            </div>
                        );
                    })}
                </div>

                <div className="card">
                    {error && <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
                    {success && <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>{success}</div>}

                    <form onSubmit={step === 1 ? handleNextStep1 : step === 3 ? handleSubmit : (e) => { e.preventDefault(); setStep(s => s + 1); }}>

                        {/* Step 1: Visit Info */}
                        {step === 1 && (
                            <>
                                <h2 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Visit Information</h2>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Appointment Date *</label>
                                        <input type="date" name="date" className="form-input" value={form.date} onChange={handleChange} required min={new Date().toISOString().split('T')[0]} />
                                        {doctor?.availableDays && (
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                Available: {doctor.availableDays.join(', ')}
                                            </p>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Preferred Time *</label>
                                        {loadingSlots ? (
                                            <select name="time" className="form-select" disabled>
                                                <option>Checking availability...</option>
                                            </select>
                                        ) : doctor?.availableSlots && doctor.availableSlots.length > 0 ? (
                                            availableTimeSlots.length > 0 ? (
                                                <select name="time" className="form-select" value={form.time} onChange={handleChange} required>
                                                    <option value="">Select a time slot</option>
                                                    {availableTimeSlots.map((slot, idx) => (
                                                        <option key={idx} value={slot}>{slot}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <select name="time" className="form-select" required disabled>
                                                    <option value="">All slots booked for this day</option>
                                                </select>
                                            )
                                        ) : (
                                            <select name="time" className="form-select" required disabled>
                                                <option value="">No slots defined by doctor</option>
                                            </select>
                                        )}
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Reason for Visit *</label>
                                    <input type="text" name="reason" className="form-input" placeholder="e.g. Regular checkup, Follow-up, Consultation" value={form.reason} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Describe Your Symptoms</label>
                                    <textarea name="symptoms" className="form-input" rows="4" placeholder="Describe any symptoms you are experiencing in detail..." value={form.symptoms} onChange={handleChange} style={{ resize: 'vertical' }}></textarea>
                                </div>
                            </>
                        )}

                        {/* Step 2: Patient Info */}
                        {step === 2 && (
                            <>
                                <h2 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Patient Information</h2>
                                <div className="form-group">
                                    <label className="form-label">Patient Full Name *</label>
                                    <input type="text" name="patientFullName" className="form-input" placeholder="Full legal name" value={form.patientFullName} onChange={handleChange} required />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Age *</label>
                                        <input type="number" name="patientAge" className="form-input" placeholder="e.g. 30" value={form.patientAge} onChange={handleChange} required min="1" max="120" />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Gender *</label>
                                        <select name="patientGender" className="form-select" value={form.patientGender} onChange={handleChange} required>
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                            <option value="Prefer not to say">Prefer not to say</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Phone Number *</label>
                                        <input type="tel" name="patientPhone" className="form-input" placeholder="e.g. 9876543210" value={form.patientPhone} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email Address *</label>
                                        <input type="email" name="patientEmail" className="form-input" placeholder="you@example.com" value={form.patientEmail} onChange={handleChange} required />
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Step 3: Review & Payment */}
                        {step === 3 && (
                            <>
                                <h2 style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Review & Payment</h2>

                                {/* Summary */}
                                <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid var(--border-glass)' }}>
                                    <h4 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Booking Summary</h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Doctor</span>
                                            <strong>Dr. {doctor?.name}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Date & Time</span>
                                            <strong>{form.date} at {form.time}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Patient</span>
                                            <strong>{form.patientFullName}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Reason</span>
                                            <strong>{form.reason}</strong>
                                        </div>
                                        <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '0.75rem', marginTop: '0.25rem', display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Consultation Fee</span>
                                            <strong style={{ color: 'var(--primary)' }}>Rs {fee}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Total Amount</span>
                                            <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>Rs {fee}</strong>
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <div className="form-group">
                                    <label className="form-label">Payment Method *</label>
                                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                                        {[
                                            { value: 'cash', label: 'Cash', icon: '💵' },
                                            { value: 'card', label: 'Card', icon: '💳' },
                                            { value: 'online', label: 'Online', icon: '📱' },
                                        ].map(method => (
                                            <label key={method.value} style={{
                                                flex: 1, minWidth: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                padding: '1rem', border: `2px solid ${form.paymentMethod === method.value ? 'var(--primary)' : 'var(--border-glass)'}`,
                                                borderRadius: '10px', cursor: 'pointer',
                                                background: form.paymentMethod === method.value ? '#EFF6FF' : '#fff',
                                                transition: 'all 0.2s',
                                            }}>
                                                <input type="radio" name="paymentMethod" value={method.value} checked={form.paymentMethod === method.value} onChange={handleChange} style={{ display: 'none' }} />
                                                <span style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{method.icon}</span>
                                                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: form.paymentMethod === method.value ? 'var(--primary)' : 'var(--text-primary)' }}>{method.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Card details if card selected */}
                                {form.paymentMethod === 'card' && (
                                    <div style={{ background: '#F8FAFC', borderRadius: '10px', padding: '1.25rem', border: '1px solid var(--border-glass)', marginTop: '1rem' }}>
                                        <h4 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Card Details</h4>
                                        <div className="form-group">
                                            <label className="form-label">Cardholder Name</label>
                                            <input type="text" className="form-input" placeholder="Name on card" />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Card Number</label>
                                            <input type="text" className="form-input" placeholder="1234 5678 9012 3456" maxLength="19" />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                            <div className="form-group">
                                                <label className="form-label">Expiry Date</label>
                                                <input type="text" className="form-input" placeholder="MM / YY" maxLength="7" />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">CVV</label>
                                                <input type="password" className="form-input" placeholder="•••" maxLength="4" />
                                            </div>
                                        </div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '0.5rem' }}>
                                            🔒 Your card details are encrypted and secure. This is a demo — no real charges will be made.
                                        </p>
                                    </div>
                                )}

                                {form.paymentMethod === 'online' && (
                                    <div style={{ background: '#F0FDFA', borderRadius: '10px', padding: '1.25rem', border: '1px solid rgba(20,184,166,0.3)', marginTop: '1rem', textAlign: 'center' }}>
                                        <p style={{ color: '#0D9488', fontWeight: 600, marginBottom: '0.25rem' }}>Online Payment</p>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>A payment link will be sent to your email: <strong>{form.patientEmail}</strong> after booking confirmation.</p>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Navigation buttons */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', gap: '1rem' }}>
                            {step > 1 ? (
                                <button type="button" className="btn btn-outline" onClick={() => setStep(s => s - 1)}>
                                    Back
                                </button>
                            ) : (
                                <div></div>
                            )}
                            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ minWidth: '160px' }}>
                                {submitting ? 'Booking...' : step === 3 ? 'Confirm Booking' : 'Continue'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BookAppointment;
