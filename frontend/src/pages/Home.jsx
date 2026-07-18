import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <>
            {/* Hero Section */}
            <section className="hero">
                <span className="hero-badge">✨ Trusted by 10,000+ Patients</span>
                <h1>
                    Book Your <span>Doctor Appointment</span> With Ease
                </h1>
                <p>
                    Find top-rated doctors, schedule appointments instantly, and manage your health journey — all in one premium platform.
                </p>
                <div className="hero-actions">
                    <Link to="/doctors" className="btn btn-primary">
                        Find a Doctor
                    </Link>
                    <Link to="/register" className="btn btn-outline">
                        Get Started Free
                    </Link>
                </div>
            </section>

            {/* Features */}
            <section className="section">
                <h2 className="section-title">Why Choose LivCare?</h2>
                <p className="section-subtitle">
                    A seamless healthcare experience designed around you
                </p>
                <div className="features-grid">
                    <div className="card feature-card">
                        <div className="feature-icon">🔍</div>
                        <h3>Find Specialists</h3>
                        <p>Browse through experienced doctors across multiple specializations and find the perfect match.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">📅</div>
                        <h3>Instant Booking</h3>
                        <p>Book appointments in seconds with our streamlined scheduling system. No waiting, no hassle.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">🔔</div>
                        <h3>Real-time Updates</h3>
                        <p>Get instant notifications on appointment approvals, reminders, and status changes.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">🛡️</div>
                        <h3>Secure & Private</h3>
                        <p>Your health data is encrypted and protected with industry-leading security standards.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>Health Dashboard</h3>
                        <p>Track all your past and upcoming appointments from a beautiful, personalized dashboard.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">👨‍⚕️</div>
                        <h3>Verified Doctors</h3>
                        <p>Every doctor on our platform is verified, ensuring you get the best possible care.</p>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Home;
