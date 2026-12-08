const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

function formatDate(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue || '');
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <div className="appointment-card">
      <div className="appointment-header">
        <span className="appointment-no">#{appointmentNo}</span>
        <span className="status-badge" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <div className="appointment-details">
        <p><strong>Doctor:</strong> {doctorName}</p>
        <p><strong>Date:</strong> {formatDate(date)}</p>
        <p><strong>Time Slot:</strong> {timeSlot}</p>
        <p>
          <strong>Visit Type:</strong> {visitType}
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </p>
        <p><strong>Fee:</strong> ₹{fee}</p>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn-cancel"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}

export default AppointmentCard;
