import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, CheckCircle, XCircle, Clock, AlertCircle, 
  Plus, Trash2, Edit3, UserCheck, Stethoscope, FileText 
} from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [noteModal, setNoteModal] = useState({ open: false, apptId: null, note: '', status: '' });
  const [msg, setMsg] = useState('');

  // New Availability Schedule State
  const [newSchedule, setNewSchedule] = useState({
    day_of_week: 0,
    start_time: '09:00',
    end_time: '17:00',
    slot_duration_minutes: 30,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [apptsRes, availRes] = await Promise.all([
        api.get('/appointments/'),
        api.get('/doctors/availability/'),
      ]);
      setAppointments(apptsRes.data);
      setAvailabilities(availRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (apptId, newStatus) => {
    if (newStatus === 'COMPLETED' || newStatus === 'REJECTED') {
      setNoteModal({ open: true, apptId, note: '', status: newStatus });
      return;
    }
    setActionLoading(true);
    try {
      await api.patch(`/appointments/${apptId}/status/`, { status: newStatus });
      setMsg(`Appointment marked as ${newStatus}`);
      fetchDashboardData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to update status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveModal = async () => {
    setActionLoading(true);
    try {
      await api.patch(`/appointments/${noteModal.apptId}/status/`, {
        status: noteModal.status,
        doctor_notes: noteModal.note,
      });
      setMsg(`Appointment marked as ${noteModal.status} with clinical notes.`);
      setNoteModal({ open: false, apptId: null, note: '', status: '' });
      fetchDashboardData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to update appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setMsg('');
    try {
      await api.post('/doctors/availability/', newSchedule);
      setMsg('New availability schedule added successfully.');
      fetchDashboardData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to add schedule.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSchedule = async (schedId) => {
    if (!window.confirm("Delete this weekly schedule?")) return;
    try {
      await api.delete(`/doctors/availability/${schedId}/`);
      setMsg('Schedule deleted.');
      fetchDashboardData();
    } catch (err) {
      setMsg('Failed to delete schedule.');
    }
  };

  const pendingAppointments = appointments.filter((a) => a.status === 'PENDING');
  const confirmedAppointments = appointments.filter((a) => a.status === 'CONFIRMED');

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Doctor Consultation Dashboard</h1>
        <p>Manage patient consultations, accept bookings, and configure consultation hours</p>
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
          <div className="metric-icon-box bg-yellow">
            <Clock size={24} />
          </div>
          <div>
            <div className="metric-val">{pendingAppointments.length}</div>
            <div className="metric-label">Pending Requests</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box bg-blue">
            <Calendar size={24} />
          </div>
          <div>
            <div className="metric-val">{confirmedAppointments.length}</div>
            <div className="metric-label">Confirmed Upcoming</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box bg-green">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="metric-val">{appointments.filter(a => a.status === 'COMPLETED').length}</div>
            <div className="metric-label">Completed Consultations</div>
          </div>
        </div>
      </div>

      {/* Grid: Left: Appointments, Right: Availability Management */}
      <div className="doctor-dashboard-layout" style={{ marginTop: '2rem' }}>
        {/* Left Column: Assigned Appointments */}
        <div className="dashboard-card">
          <div className="card-header-flex">
            <h3>Assigned Patient Appointments</h3>
            <span className="badge-count">{appointments.length} Total</span>
          </div>

          {loading ? (
            <div className="loader-container">
              <div className="spinner"></div>
              <p>Loading appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="empty-state">
              <Calendar size={40} className="text-muted" />
              <h4>No patient appointments booked yet</h4>
              <p>Ensure your weekly availability hours are configured below so patients can book.</p>
            </div>
          ) : (
            <div className="appointments-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date & Time</th>
                    <th>Reason / Symptoms</th>
                    <th>Status</th>
                    <th>Clinical Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>
                        <strong>{appt.patient?.first_name} {appt.patient?.last_name || appt.patient?.username}</strong>
                        <div className="text-muted text-xs">{appt.patient?.email}</div>
                        <div className="text-muted text-xs">{appt.patient?.phone}</div>
                      </td>
                      <td>
                        <div><strong>{appt.appointment_date}</strong></div>
                        <div className="text-muted text-xs">{appt.appointment_time} - {appt.end_time}</div>
                      </td>
                      <td>
                        <div className="notes-col">
                          <div>{appt.reason}</div>
                          {appt.doctor_notes && (
                            <div className="doctor-prescription">
                              <strong>Notes:</strong> {appt.doctor_notes}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-${appt.status.toLowerCase()}`}>
                          {appt.status}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell">
                          {appt.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(appt.id, 'CONFIRMED')}
                                className="btn-success-sm"
                                title="Accept appointment"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleStatusChange(appt.id, 'REJECTED')}
                                className="btn-danger-sm"
                                title="Reject appointment"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {appt.status === 'CONFIRMED' && (
                            <button
                              onClick={() => handleStatusChange(appt.id, 'COMPLETED')}
                              className="btn-primary-sm"
                              title="Mark consultation completed and add medical notes"
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Doctor Availability Management */}
        <div className="dashboard-card">
          <div className="card-header-flex">
            <h3>Weekly Consultation Hours</h3>
          </div>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            Set your weekly office hours. The system automatically computes bookable consultation slots for patients based on these schedules.
          </p>

          <form onSubmit={handleAddSchedule} className="add-schedule-form">
            <div className="form-group">
              <label>Day of Week</label>
              <select
                value={newSchedule.day_of_week}
                onChange={(e) => setNewSchedule({ ...newSchedule, day_of_week: Number(e.target.value) })}
              >
                {DAYS.map((day, idx) => (
                  <option key={idx} value={idx}>{day}</option>
                ))}
              </select>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="time"
                  required
                  value={newSchedule.start_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input
                  type="time"
                  required
                  value={newSchedule.end_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Slot Duration (Minutes)</label>
              <select
                value={newSchedule.slot_duration_minutes}
                onChange={(e) => setNewSchedule({ ...newSchedule, slot_duration_minutes: Number(e.target.value) })}
              >
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes</option>
                <option value={60}>60 Minutes</option>
              </select>
            </div>

            <button type="submit" className="btn btn-outline btn-block" disabled={actionLoading}>
              <Plus size={16} /> Add Schedule Window
            </button>
          </form>

          <div className="availabilities-list" style={{ marginTop: '1.5rem' }}>
            <h4>Active Weekly Schedules</h4>
            {availabilities.length === 0 ? (
              <p className="text-muted text-sm">No schedules set. Add a schedule above.</p>
            ) : (
              availabilities.map((sched) => (
                <div key={sched.id} className="avail-item">
                  <div>
                    <strong>{sched.day_name}</strong>
                    <div className="text-muted text-xs">
                      {sched.start_time.slice(0, 5)} - {sched.end_time.slice(0, 5)} ({sched.slot_duration_minutes} mins)
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteSchedule(sched.id)}
                    className="btn-icon text-danger"
                    title="Delete schedule"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Note / Prescription Modal */}
      {noteModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Update Appointment: {noteModal.status}</h3>
            <p>Add consultation summary, prescription, or clinical remarks for the patient.</p>
            <div className="form-group" style={{ margin: '1rem 0' }}>
              <label>Doctor's Remarks / Prescription</label>
              <textarea
                rows="4"
                placeholder="Enter diagnosis, prescribed medications, follow-up advice..."
                value={noteModal.note}
                onChange={(e) => setNoteModal({ ...noteModal, note: e.target.value })}
              ></textarea>
            </div>
            <div className="flex-center gap-2" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setNoteModal({ open: false, apptId: null, note: '', status: '' })}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveModal}
                disabled={actionLoading}
              >
                Confirm & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
