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
    <nav style={{ display: 'flex', gap: '16px', padding: '12px 20px', borderBottom: '1px solid #ddd', alignItems: 'center' }}>
      <strong>MediSlot</strong>
      {!token && <Link to="/">Login</Link>}
      {token && (
        <>
          <Link to="/book">Book Appointment</Link>
          <Link to="/my-appointments">My Appointments</Link>
          {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
          <button type="button" onClick={handleLogout} style={{ marginLeft: 'auto' }}>
            Logout
          </button>
        </>
      )}
    </nav>
  );
}

export default NavBar;
