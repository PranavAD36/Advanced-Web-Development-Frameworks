import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(`${API_URL}/appointments/my`, { headers: { Authorization: `Bearer ${token}` } });
        const data = await response.json();
        if (response.status === 401) { logout(); navigate('/'); return; }
        if (!response.ok) throw new Error();
        setAppointments(data.appointments);
      } catch { setError('Unable to load your appointments. Please try again.'); }
      finally { setLoading(false); }
    };
    load();
  }, [token, logout, navigate]);

  const cancel = async appointmentNo => {
    const appointment = appointments.find(item => item.appointmentNo === appointmentNo);
    try {
      const response = await fetch(`${API_URL}/appointments/${appointment._id}/cancel`, {
        method: 'PATCH', headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setAppointments(items => items.map(item => item._id === appointment._id ? data.appointment : item));
    } catch (err) { setError(err.message); }
  };

  const filtered = appointments.filter(item =>
    (statusFilter === 'All' || item.status === statusFilter) &&
    (typeFilter === 'All' || item.visitType === typeFilter)
  );

  return (
    <main className="page">
      <h1>My Appointments</h1>
      <div className="filters">
        <label>Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          {['All','booked','checked-in','in-consultation','completed','cancelled'].map(value => <option key={value}>{value}</option>)}
        </select></label>
        <label>Visit type<select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          {['All','in-person','video'].map(value => <option key={value}>{value}</option>)}
        </select></label>
      </div>
      {loading && <p>Loading appointments...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && <div className="cards">{filtered.map(item => (
        <AppointmentCard key={item._id} appointmentNo={item.appointmentNo}
          doctorName={item.doctorId?.name} date={item.date} timeSlot={item.timeSlot}
          visitType={item.visitType} status={item.status} fee={item.fee} onCancel={cancel} />
      ))}</div>}
    </main>
  );
}
