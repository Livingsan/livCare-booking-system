import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorDetail = () => {
    const { doctorId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('about');
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewError, setReviewError] = useState('');

    useEffect(() => {
        const fetchDoctorAndReviews = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/doctors/${doctorId}`);
                setDoctor(data);
                const { data: revData } = await axios.get(`${API_URL}/doctors/${doctorId}/reviews`);
                setReviews(revData);
            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };
        fetchDoctorAndReviews();
    }, [doctorId]);

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;
    if (!doctor) return <div className="section" style={{ textAlign: 'center' }}><p>Doctor not found.</p></div>;

    const renderStars = (rating, interactive = false, setRating = null) => {
        const stars = Math.round(rating || 0);
        return (
            <span style={{ display: 'inline-flex', gap: '0.2rem', color: '#F59E0B' }}>
                {[1, 2, 3, 4, 5].map(i => (
                    <span 
                        key={i} 
                        style={{ cursor: interactive ? 'pointer' : 'default', fontSize: '1.2em' }}
                        onClick={() => interactive && setRating && setRating(i)}
                    >
                        {i <= stars ? '★' : '☆'}
                    </span>
                ))}
            </span>
        );
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setReviewError('');
        setSubmittingReview(true);
        try {
            await axios.post(`${API_URL}/doctors/${doctorId}/reviews`, reviewForm, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            // Refresh
            const { data: revData } = await axios.get(`${API_URL}/doctors/${doctorId}/reviews`);
            setReviews(revData);
            const { data: docData } = await axios.get(`${API_URL}/doctors/${doctorId}`);
            setDoctor(docData);
            setReviewForm({ rating: 5, comment: '' });
        } catch (err) {
            setReviewError(err.response?.data?.message || 'Failed to submit review');
        }
        setSubmittingReview(false);
    };

    return (
        <div style={{ background: '#F1F5F9', minHeight: 'calc(100vh - 70px)' }}>
            {/* Hero Banner */}
            <div style={{ background: 'linear-gradient(135deg, #2563EB 0%, #14B8A6 100%)', padding: '2.5rem 2rem' }}>
                <div style={{ maxWidth: '960px', margin: '0 auto', display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <div className="doctor-avatar" style={{ width: '100px', height: '100px', fontSize: '2.5rem', flexShrink: 0, border: '3px solid rgba(255,255,255,0.4)' }}>
                        {doctor.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                        <h1 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.25rem' }}>Dr. {doctor.name}</h1>
                        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1rem', marginBottom: '0.75rem' }}>{doctor.specialization}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                            <span style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '0.3rem 0.9rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                                {doctor.experience || 0} yrs experience
                            </span>
                            <span style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '0.3rem 0.9rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                                Rs {doctor.feesPerConsultation || 'N/A'} fee
                            </span>
                            {doctor.ratings > 0 && (
                                <span style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '0.3rem 0.9rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                                    {renderStars(doctor.ratings)} ({doctor.reviewCount || 0} reviews)
                                </span>
                            )}
                        </div>
                    </div>
                    {user && user.role === 'patient' && (
                        <button
                            className="btn"
                            style={{ background: '#fff', color: 'var(--primary)', fontWeight: 700, padding: '0.75rem 2rem', flexShrink: 0 }}
                            onClick={() => navigate(`/book/${doctor._id}`)}
                        >
                            Book Appointment
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs + Content */}
            <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem' }}>
                {/* Tab bar */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid var(--border-glass)', paddingBottom: '0' }}>
                    {['about', 'schedule', 'reviews'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                padding: '0.6rem 1.5rem',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer',
                                color: activeTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
                                borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                                marginBottom: '-2px',
                                textTransform: 'capitalize',
                                fontFamily: 'var(--font-family)',
                            }}
                        >
                            {tab === 'about' ? 'About' : tab === 'schedule' ? 'Schedule & Fees' : 'Ratings & Reviews'}
                        </button>
                    ))}
                </div>

                {/* About Tab */}
                {activeTab === 'about' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        {/* Left column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div className="card">
                                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '1rem' }}>About Doctor</h3>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', fontSize: '0.95rem' }}>
                                    {doctor.about || `Dr. ${doctor.name} is a qualified ${doctor.specialization} with ${doctor.experience || 0} years of experience providing excellent patient care.`}
                                </p>
                            </div>
                            <div className="card">
                                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '1rem' }}>Qualifications</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                    {doctor.qualifications || 'MBBS, MD — Information not provided'}
                                </p>
                            </div>
                        </div>
                        {/* Right column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div className="card">
                                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '1rem' }}>Areas of Expertise</h3>
                                {doctor.expertise && doctor.expertise.length > 0 ? (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {doctor.expertise.map((e, i) => (
                                            <span key={i} style={{ background: '#EFF6FF', color: 'var(--primary)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 500 }}>
                                                {e}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Not specified</p>
                                )}
                            </div>
                            <div className="card">
                                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1rem' }}>Quick Info</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Specialization</span>
                                        <strong style={{ color: 'var(--text-primary)' }}>{doctor.specialization}</strong>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Experience</span>
                                        <strong style={{ color: 'var(--text-primary)' }}>{doctor.experience || 0} Years</strong>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Consultation Fee</span>
                                        <strong style={{ color: 'var(--primary)' }}>Rs {doctor.feesPerConsultation || 'N/A'}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Schedule Tab */}
                {activeTab === 'schedule' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="card">
                            <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1rem' }}>Available Days</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {DAYS.map(day => {
                                    const isAvail = doctor.availableDays && doctor.availableDays.includes(day);
                                    return (
                                        <div key={day} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid #F1F5F9' }}>
                                            <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{day}</span>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isAvail ? '#047857' : 'var(--text-muted)', background: isAvail ? 'rgba(16,185,129,0.1)' : '#F1F5F9', padding: '0.2rem 0.7rem', borderRadius: '20px' }}>
                                                {isAvail ? 'Available' : 'Unavailable'}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div className="card">
                                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1rem' }}>Available Time Slots</h3>
                                {doctor.availableSlots && doctor.availableSlots.length > 0 ? (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {doctor.availableSlots.map((slot, i) => (
                                            <span key={i} style={{ background: '#EFF6FF', color: 'var(--primary)', padding: '0.4rem 0.9rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 500, border: '1px solid rgba(37,99,235,0.2)' }}>
                                                {slot}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Time slots not specified. Contact clinic for details.</p>
                                )}
                            </div>
                            <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1rem' }}>Consultation Fee</h3>
                                <p style={{ color: 'var(--primary)', fontSize: '2rem', fontWeight: 800 }}>Rs {doctor.feesPerConsultation || 'N/A'}</p>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Per consultation session</p>
                                {user && user.role === 'patient' && (
                                    <button className="btn btn-primary btn-block" style={{ marginTop: '1rem' }} onClick={() => navigate(`/book/${doctor._id}`)}>
                                        Book Now
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        
                        {/* Overall Rating Card */}
                        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                            <div style={{ marginBottom: '0.5rem' }}>
                                {renderStars(doctor.ratings)}
                            </div>
                            <h3 style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                                {doctor.ratings > 0 ? `${doctor.ratings.toFixed(1)} / 5` : 'No Ratings Yet'}
                            </h3>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                {doctor.reviewCount > 0 ? `Based on ${doctor.reviewCount} patient reviews` : 'Be the first to review this doctor.'}
                            </p>
                        </div>

                        {/* Review Submission Form */}
                        {user && user.role === 'patient' && (
                            <div className="card" style={{ background: '#F8FAFC', border: '1px solid var(--border-glass)' }}>
                                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1rem' }}>Write a Review</h3>
                                {reviewError && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{reviewError}</div>}
                                <form onSubmit={handleReviewSubmit}>
                                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                                        <label className="form-label">Rating</label>
                                        <div style={{ fontSize: '1.5rem' }}>
                                            {renderStars(reviewForm.rating, true, (r) => setReviewForm(p => ({ ...p, rating: r })))}
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Your Comment</label>
                                        <textarea 
                                            className="form-input" 
                                            rows="3" 
                                            placeholder="How was your experience?" 
                                            value={reviewForm.comment} 
                                            onChange={(e) => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                                            required 
                                            style={{ resize: 'vertical' }}
                                        ></textarea>
                                    </div>
                                    <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                                        {submittingReview ? 'Submitting...' : 'Submit Review'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Reviews List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {reviews.length === 0 ? (
                                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No reviews yet.</p>
                            ) : (
                                reviews.map(rev => (
                                    <div key={rev._id} className="card" style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <strong style={{ color: 'var(--text-primary)' }}>{rev.patient?.name || 'Anonymous'}</strong>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                                {new Date(rev.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div style={{ marginBottom: '0.5rem' }}>
                                            {renderStars(rev.rating)}
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                                            {rev.comment}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>

                    </div>
                )}

                {/* Book CTA at bottom */}
                {user && user.role === 'patient' && (
                    <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                        <button className="btn btn-primary" style={{ padding: '0.9rem 3rem', fontSize: '1rem' }} onClick={() => navigate(`/book/${doctor._id}`)}>
                            Book an Appointment with Dr. {doctor.name}
                        </button>
                    </div>
                )}
                {!user && (
                    <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                        <Link to="/login" className="btn btn-primary" style={{ padding: '0.9rem 3rem', fontSize: '1rem' }}>
                            Login to Book Appointment
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorDetail;
