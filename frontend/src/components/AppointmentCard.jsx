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
    <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '14px', marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <strong>#{appointmentNo}</strong>
        <span
          style={{
            backgroundColor: badgeColor,
            color: '#fff',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '12px',
          }}
        >
          {status}
        </span>
      </div>

      <p><strong>Doctor:</strong> {doctorName}</p>
      <p><strong>Date:</strong> {formatDate(date)}</p>
      <p><strong>Time Slot:</strong> {timeSlot}</p>
      <p>
        <strong>Visit Type:</strong> {visitType}{' '}
        {visitType === 'video' && (
          <span
            style={{
              backgroundColor: '#222',
              color: '#fff',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '11px',
              marginLeft: '6px',
            }}
          >
            VIDEO
          </span>
        )}
      </p>
      <p><strong>Fee:</strong> ₹{fee}</p>

      {status === 'booked' && (
        <button type="button" onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default AppointmentCard;
