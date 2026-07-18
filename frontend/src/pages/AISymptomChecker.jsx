import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const AISymptomChecker = () => {
    const [symptoms, setSymptoms] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    const checkSymptoms = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user?.token || localStorage.getItem('token')}`,
                },
            };
            const { data } = await axios.post(`${API_URL}/ai/symptom-checker`, { symptoms }, config);
            setResult(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to analyze symptoms. Ensure backend and Ollama are running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ background: '#F1F5F9', minHeight: 'calc(100vh - 70px)', padding: '2rem' }}>
            <div style={{ maxWidth: '860px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                        AI Health Assistant
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                        Describe your symptoms and our AI will assess your condition and recommend the right specialist.
                    </p>
                </div>

                {/* Input Card */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                        Describe Your Symptoms
                    </h2>
                    <form onSubmit={checkSymptoms}>
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <textarea
                                className="form-input"
                                rows="5"
                                value={symptoms}
                                onChange={(e) => setSymptoms(e.target.value)}
                                placeholder="E.g., I have been experiencing a severe headache for the past two days, accompanied by blurry vision and slight nausea..."
                                required
                                style={{ fontSize: '0.95rem', resize: 'vertical' }}
                            ></textarea>
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ padding: '0.75rem 2rem', fontSize: '0.95rem' }}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff', display: 'inline-block', marginRight: '8px' }}></span>
                                    Analyzing...
                                </>
                            ) : 'Analyze Symptoms'}
                        </button>
                    </form>
                </div>

                {error && (
                    <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
                        {error}
                    </div>
                )}

                {result && (
                    <div style={{ animation: 'fadeInUp 0.5s ease' }}>
                        {/* Assessment Card */}
                        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.8rem' }}>
                                Medical Assessment
                            </h3>
                            <p style={{ color: 'var(--text-primary)', fontSize: '1rem', lineHeight: '1.75' }}>
                                {result.assessment}
                            </p>
                            <div style={{ marginTop: '1.25rem', padding: '0.75rem 1rem', background: '#EFF6FF', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Recommended Specialist:</span>
                                <strong style={{ color: 'var(--primary)', fontSize: '1rem' }}>{result.specialization}</strong>
                            </div>
                        </div>

                        {/* Doctors Section */}
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Available {result.specialization}s
                        </h3>

                        {result.doctors && result.doctors.length > 0 ? (
                            <div className="grid-2">
                                {result.doctors.map(doctor => (
                                    <div key={doctor._id} className="card" style={{ padding: '1.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                            <div className="doctor-avatar" style={{ width: '52px', height: '52px', fontSize: '1.2rem', margin: 0, flexShrink: 0 }}>
                                                {doctor.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h4 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '2px' }}>Dr. {doctor.name}</h4>
                                                <span className="badge badge-doctor">{doctor.specialization}</span>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            <span>{doctor.experience || '5+'} yrs experience</span>
                                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Rs {doctor.feesPerConsultation}</span>
                                        </div>
                                        <button
                                            className="btn btn-primary btn-block btn-sm"
                                            onClick={() => navigate(`/book/${doctor._id}`)}
                                        >
                                            Book Appointment
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="card" style={{ textAlign: 'center', padding: '2rem', border: '1px dashed var(--border-glass)' }}>
                                <p style={{ color: 'var(--text-secondary)' }}>
                                    No <strong>{result.specialization}s</strong> are currently available in our system.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AISymptomChecker;
