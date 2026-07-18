import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-logo">
                🩺 LivCare
            </Link>
            <div className="navbar-links">
                <Link to="/">Home</Link>
                <Link to="/doctors">Doctors</Link>
                {user && user.role === 'patient' && (
                    <Link to="/ai-symptom-checker">AI Assistant</Link>
                )}
                {user ? (
                    <>
                        <Link to={
                            user.role === 'admin' ? '/admin' :
                            user.role === 'doctor' ? '/doctor-dashboard' :
                            '/dashboard'
                        }>
                            Dashboard
                        </Link>
                        <button onClick={handleLogout} className="btn btn-outline btn-sm">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register" className="btn btn-primary btn-sm">
                            Sign Up
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
