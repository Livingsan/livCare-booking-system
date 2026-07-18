import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterSpec, setFilterSpec] = useState('');

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/doctors`);
                setDoctors(data);
            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };
        fetchDoctors();
    }, []);

    const specializations = [...new Set(doctors.map(d => d.specialization).filter(Boolean))];

    const filtered = doctors.filter(doc => {
        const matchName = doc.name.toLowerCase().includes(search.toLowerCase());
        const matchSpec = filterSpec ? doc.specialization === filterSpec : true;
        return matchName && matchSpec;
    });

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    return (
        <div style={{ background: '#F1F5F9', minHeight: 'calc(100vh - 70px)' }}>
            {/* Page Header */}
            <div style={{ background: 'linear-gradient(135deg, #2563EB 0%, #14B8A6 100%)', padding: '3rem 2rem', textAlign: 'center' }}>
                <h1 style={{ color: '#fff', fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Find a Doctor</h1>
                <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1rem' }}>Browse our network of verified, top-rated healthcare professionals</p>

                {/* Search Bar */}
                <div style={{ marginTop: '1.75rem', display: 'flex', gap: '0.75rem', maxWidth: '600px', margin: '1.75rem auto 0' }}>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search by doctor name..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ flex: 1, background: '#fff' }}
                    />
                    <select
                        className="form-select"
                        value={filterSpec}
                        onChange={e => setFilterSpec(e.target.value)}
                        style={{ width: '200px', background: '#fff' }}
                    >
                        <option value="">All Specializations</option>
                        {specializations.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            {/* Results */}
            <div className="section" style={{ paddingTop: '2rem' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                    Showing <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> doctor{filtered.length !== 1 ? 's' : ''}
                    {filterSpec && <> in <strong style={{ color: 'var(--primary)' }}>{filterSpec}</strong></>}
                </p>

                {filtered.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--border-glass)' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>No doctors found matching your search.</p>
                    </div>
                ) : (
                    <div className="grid-3">
                        {filtered.map((doc) => (
                            <div key={doc._id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                                {/* Top section */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                                    <div className="doctor-avatar" style={{ width: '60px', height: '60px', fontSize: '1.4rem', margin: 0, flexShrink: 0 }}>
                                        {doc.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h3 style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '3px' }}>Dr. {doc.name}</h3>
                                        <span className="badge badge-doctor">{doc.specialization}</span>
                                    </div>
                                </div>

                                {/* Divider */}
                                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>{doc.experience || 0}</div>
                                            <div style={{ color: 'var(--text-secondary)' }}>Years Exp.</div>
                                        </div>
                                        <div style={{ width: '1px', background: 'var(--border-glass)' }}></div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>Rs {doc.feesPerConsultation || 'N/A'}</div>
                                            <div style={{ color: 'var(--text-secondary)' }}>Consultation</div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                                    <Link
                                        to={`/doctors/${doc._id}`}
                                        className="btn btn-outline btn-sm"
                                        style={{ flex: 1 }}
                                    >
                                        View Profile
                                    </Link>
                                    <Link
                                        to={`/book/${doc._id}`}
                                        className="btn btn-primary btn-sm"
                                        style={{ flex: 1 }}
                                    >
                                        Book
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Doctors;
