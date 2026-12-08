import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [cancellingNo, setCancellingNo] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function fetchAppointments() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch');
        }

        const data = await response.json();
        if (!ignore) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchAppointments();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    if (cancellingNo) return;

    const target = appointments.find((appt) => appt.appointmentNo === appointmentNo);
    if (!target) return;

    setCancellingNo(appointmentNo);
    setActionMessage('');

    try {
      const response = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setActionMessage(data.message || 'Unable to cancel appointment.');
        return;
      }

      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === updated._id
            ? { ...appt, ...updated, doctorId: appt.doctorId }
            : appt
        )
      );
      setActionMessage(`Appointment ${appointmentNo} cancelled.`);
    } catch {
      setActionMessage('Unable to cancel appointment. Please try again.');
    } finally {
      setCancellingNo('');
    }
  };

  const filteredAppointments = appointments.filter(
    (appt) =>
      (statusFilter === 'All' || appt.status === statusFilter) &&
      (visitTypeFilter === 'All' || appt.visitType === visitTypeFilter)
  );

  return (
    <div className="page-container">
      <h2>My Appointments</h2>

      <div className="filters-bar">
        <label className="filter-group">
          Status
          <select
            className="form-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>

        <label className="filter-group">
          Visit Type
          <select
            className="form-input"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
      </div>

      {cancellingNo && <p className="info-text">Cancelling appointment {cancellingNo}...</p>}
      {actionMessage && <p className="alert-success">{actionMessage}</p>}

      {loading ? (
        <p className="info-text">Loading appointments...</p>
      ) : error ? (
        <p className="alert-error">{error}</p>
      ) : filteredAppointments.length === 0 ? (
        <div className="card">
          <p className="info-text">No appointments found.</p>
        </div>
      ) : (
        filteredAppointments.map((appt) => (
          <AppointmentCard
            key={appt._id || appt.appointmentNo}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name || ''}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))
      )}
    </div>
  );
}

export default MyAppointmentsPage;
