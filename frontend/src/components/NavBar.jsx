import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <span className="navbar-brand">MediSlot</span>
      <div className="navbar-links">
        {!token && (
          <Link to="/" className="navbar-link">
            Login
          </Link>
        )}
        {token && (
          <>
            <Link to="/book" className="navbar-link">
              Book Appointment
            </Link>
            <Link to="/my-appointments" className="navbar-link">
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link to="/doctor" className="navbar-link">
                Doctor Panel
              </Link>
            )}
            <button type="button" onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
