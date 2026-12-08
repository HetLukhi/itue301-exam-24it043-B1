import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const response = await fetch(`${API_URL}/doctors`);
        const data = await response.json();
        if (!ignore && response.ok) {
          const availableDoctors = (data.doctors || []).filter((doc) => doc.isAvailable);
          setDoctors(availableDoctors);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load doctors. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derive payable fee directly during render from selected doctor and visit type
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError('');
    setBookedNo('');

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Booking failed. Please try again.');
        return;
      }

      setBookedNo(data.appointmentNo);
    } catch {
      setError('Unable to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container page-container--narrow">
      <div className="card">
        <h2>Book Appointment</h2>

        {loadingDoctors && <p className="info-text">Loading doctors...</p>}
        {error && <p className="alert-error">{error}</p>}
        {bookedNo && (
          <p className="alert-success">
            Appointment booked successfully! Appointment No: <strong>{bookedNo}</strong>
          </p>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-group">
            Doctor
            <select
              className="form-input"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
              disabled={loadingDoctors || submitting}
            >
              <option value="">Select a doctor</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                </option>
              ))}
            </select>
          </label>

          <label className="form-group">
            Date
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              disabled={submitting}
            />
          </label>

          <label className="form-group">
            Time Slot
            <select
              className="form-input"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              disabled={submitting}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label className="form-group">
            Visit Type
            <select
              className="form-input"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              disabled={submitting}
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video</option>
            </select>
          </label>

          <p className="fee-summary">
            <strong>Payable fee: ₹{payableFee}</strong>
          </p>

          <button type="submit" className="btn-primary" disabled={submitting || loadingDoctors}>
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookAppointmentPage;
