import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

function MyAppointmentsPage() {
  const [appointments] = useState([]);

  const handleCancel = (appointmentNo) => {
    // API cancellation integration will be added in Task 2.
    void appointmentNo;
  };

  return (
    <div style={{ maxWidth: '640px', margin: '30px auto', padding: '20px' }}>
      <h2>My Appointments</h2>
      {appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        appointments.map((appt) => (
          <AppointmentCard
            key={appt.appointmentNo}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorName}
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
