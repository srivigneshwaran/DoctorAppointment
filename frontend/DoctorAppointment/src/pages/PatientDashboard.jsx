import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, Clock, AlertCircle, CheckCircle, XCircle, 
  User, Plus, RefreshCw, FileText, Stethoscope 
} from 'lucide-react';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [actionLoading, setActionLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments/');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (apptId) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    setActionLoading(true);
    setMsg('');
    try {
      await api.patch(`/appointments/${apptId}/status/`, { status: 'CANCELLED' });
      setMsg('Appointment has been successfully cancelled.');
      fetchAppointments();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to cancel appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredAppointments = appointments.filter((a) => {
    if (filter === 'ALL') return true;
    return a.status === filter;
  });

  const upcomingCount = appointments.filter((a) => ['PENDING', 'CONFIRMED'].includes(a.status)).length;
  const completedCount = appointments.filter((a) => a.status === 'COMPLETED').length;
  const cancelledCount = appointments.filter((a) => ['CANCELLED', 'REJECTED'].includes(a.status)).length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header flex-between">
        <div>
          <h1>Welcome, {user?.first_name || user?.username}!</h1>
          <p>Manage your health consultations, upcoming visits, and medical history</p>
        </div>
        <Link to="/doctors" className="btn btn-primary flex-center gap-1">
          <Plus size={18} /> Book New Appointment
        </Link>
      </div>

      {msg && (
        <div className="alert alert-info flex-center gap-2" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={18} />
          <span>{msg}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-box bg-blue">
            <Calendar size={24} />
          </div>
          <div>
            <div className="metric-val">{upcomingCount}</div>
            <div className="metric-label">Active Appointments</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box bg-green">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="metric-val">{completedCount}</div>
            <div className="metric-label">Completed Consultations</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box bg-red">
            <XCircle size={24} />
          </div>
          <div>
            <div className="metric-val">{cancelledCount}</div>
            <div className="metric-label">Cancelled / Rejected</div>
          </div>
        </div>
      </div>

      {/* Appointments Section */}
      <div className="dashboard-card" style={{ marginTop: '2rem' }}>
        <div className="card-header-flex">
          <h3>Your Appointments History</h3>
          <div className="filters-row">
            {['ALL', 'CONFIRMED', 'PENDING', 'COMPLETED', 'CANCELLED'].map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loader-container">
            <div className="spinner"></div>
            <p>Loading appointments...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="empty-state">
            <Calendar size={40} className="text-muted" />
            <h4>No appointments found for this filter</h4>
            <p>Explore verified doctors to schedule your first visit.</p>
            <Link to="/doctors" className="btn btn-primary">Find Doctors</Link>
          </div>
        ) : (
          <div className="appointments-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Date & Time</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Notes / Symptoms</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appt) => (
                  <tr key={appt.id}>
                    <td>
                      <div className="doctor-cell flex-center gap-2" style={{ justifyContent: 'flex-start' }}>
                        <div className="doctor-avatar-circle small">
                          {appt.doctor?.user?.first_name?.[0] || 'D'}
                        </div>
                        <div>
                          <strong>Dr. {appt.doctor?.user?.first_name} {appt.doctor?.user?.last_name}</strong>
                          <div className="text-muted text-xs">{appt.doctor?.qualification}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="specialty-pill">
                        {appt.doctor?.specialization?.name || 'General'}
                      </span>
                    </td>
                    <td>
                      <div><strong>{appt.appointment_date}</strong></div>
                      <div className="text-muted text-xs">{appt.appointment_time} - {appt.end_time}</div>
                    </td>
                    <td>${appt.doctor?.consultation_fee}</td>
                    <td>
                      <span className={`status-badge status-${appt.status.toLowerCase()}`}>
                        {appt.status}
                      </span>
                    </td>
                    <td>
                      <div className="notes-col">
                        <div><strong>Reason:</strong> {appt.reason}</div>
                        {appt.doctor_notes && (
                          <div className="doctor-prescription">
                            <strong>Dr Note:</strong> {appt.doctor_notes}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {['PENDING', 'CONFIRMED'].includes(appt.status) && (
                        <button
                          onClick={() => handleCancelAppointment(appt.id)}
                          disabled={actionLoading}
                          className="btn-danger-sm"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
