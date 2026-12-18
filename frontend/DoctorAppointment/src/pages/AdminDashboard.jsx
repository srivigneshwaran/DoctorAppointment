import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  Users, Stethoscope, Calendar, CheckCircle, Shield, 
  Search, AlertCircle, Check, X 
} from 'lucide-react';

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('appointments'); // 'appointments', 'doctors', 'users'
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [apptsRes, docsRes, usersRes] = await Promise.all([
        api.get('/appointments/'),
        api.get('/doctors/'),
        api.get('/accounts/users/'),
      ]);
      setAppointments(apptsRes.data);
      setDoctors(docsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (apptId, newStatus) => {
    try {
      await api.patch(`/appointments/${apptId}/status/`, { status: newStatus });
      setMsg(`Appointment #${apptId} set to ${newStatus}`);
      fetchAdminData();
    } catch (err) {
      setMsg('Failed to update status.');
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div className="flex-center gap-2" style={{ justifyContent: 'flex-start' }}>
          <Shield size={28} className="text-primary" />
          <h1>MediCare Administration Hub</h1>
        </div>
        <p>Comprehensive system management: all registered users, practitioners, and appointment pipelines</p>
      </div>

      {msg && (
        <div className="alert alert-info flex-center gap-2" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={18} />
          <span>{msg}</span>
        </div>
      )}

      {/* Overview Stats */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-box bg-blue">
            <Users size={24} />
          </div>
          <div>
            <div className="metric-val">{users.length}</div>
            <div className="metric-label">Total Users</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box bg-purple">
            <Stethoscope size={24} />
          </div>
          <div>
            <div className="metric-val">{doctors.length}</div>
            <div className="metric-label">Doctors</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box bg-green">
            <Calendar size={24} />
          </div>
          <div>
            <div className="metric-val">{appointments.length}</div>
            <div className="metric-label">Total Appointments</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box bg-yellow">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="metric-val">
              {appointments.filter((a) => a.status === 'PENDING').length}
            </div>
            <div className="metric-label">Pending Approval</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-bar" style={{ marginTop: '2rem' }}>
        <button
          className={`tab-btn ${tab === 'appointments' ? 'active' : ''}`}
          onClick={() => setTab('appointments')}
        >
          All Appointments ({appointments.length})
        </button>
        <button
          className={`tab-btn ${tab === 'doctors' ? 'active' : ''}`}
          onClick={() => setTab('doctors')}
        >
          Doctors Directory ({doctors.length})
        </button>
        <button
          className={`tab-btn ${tab === 'users' ? 'active' : ''}`}
          onClick={() => setTab('users')}
        >
          User Accounts ({users.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div className="dashboard-card" style={{ marginTop: '1rem' }}>
        {loading ? (
          <div className="loader-container">
            <div className="spinner"></div>
            <p>Loading administrative data...</p>
          </div>
        ) : tab === 'appointments' ? (
          <div className="appointments-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Admin Override</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td>#{a.id}</td>
                    <td>
                      <strong>{a.patient?.first_name} {a.patient?.last_name || a.patient?.username}</strong>
                      <div className="text-muted text-xs">{a.patient?.email}</div>
                    </td>
                    <td>
                      <strong>Dr. {a.doctor?.user?.first_name} {a.doctor?.user?.last_name}</strong>
                      <div className="text-muted text-xs">{a.doctor?.specialization?.name}</div>
                    </td>
                    <td>
                      {a.appointment_date} <br />
                      <span className="text-muted text-xs">{a.appointment_time}</span>
                    </td>
                    <td>
                      <span className={`status-badge status-${a.status.toLowerCase()}`}>
                        {a.status}
                      </span>
                    </td>
                    <td>{a.reason}</td>
                    <td>
                      <select
                        value={a.status}
                        onChange={(e) => handleUpdateStatus(a.id, e.target.value)}
                        className="status-select"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'doctors' ? (
          <div className="appointments-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Qualifications</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>Dr. {d.user.first_name} {d.user.last_name || d.user.username}</strong>
                      <div className="text-muted text-xs">{d.user.email}</div>
                    </td>
                    <td>{d.specialization?.name || 'General'}</td>
                    <td>{d.qualification}</td>
                    <td>{d.experience_years} years</td>
                    <td>${d.consultation_fee}</td>
                    <td>
                      <span className="badge-approved">Approved</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="appointments-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td><strong>{u.username}</strong></td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge role-${u.role}`}>{u.role.toUpperCase()}</span>
                    </td>
                    <td>{u.phone || 'N/A'}</td>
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
