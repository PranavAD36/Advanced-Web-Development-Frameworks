const statusColors = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#f97316',
  completed: '#16a34a',
  cancelled: '#6b7280'
};

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const formatted = new Date(date).toLocaleDateString('en-GB', { timeZone: 'UTC' });
  return (
    <article className="appointment-card">
      <div className="card-head">
        <strong>{appointmentNo}</strong>
        <span className="status-pill" style={{ background: statusColors[status] || '#6b7280' }}>{status}</span>
      </div>
      <p><strong>Doctor:</strong> {doctorName}</p>
      <p><strong>Date:</strong> {formatted}</p>
      <p><strong>Time:</strong> {timeSlot}</p>
      <p><strong>Visit type:</strong> {visitType} {visitType === 'video' && <span className="video-tag">VIDEO</span>}</p>
      <p><strong>Fee:</strong> ₹{fee}</p>
      {status === 'booked' && <button className="danger" onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </article>
  );
}
