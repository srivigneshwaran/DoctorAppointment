import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  Stethoscope, Award, DollarSign, MapPin, Calendar, Clock, 
  CheckCircle, AlertCircle, ArrowLeft, ShieldCheck 
} from 'lucide-react';

export default function DoctorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [loading, setLoading] = useState(true);

  // Default to tomorrow's date
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    setSelectedDate(dateStr);
  }, []);

  useEffect(() => {
    fetchDoctorDetails();
  }, [id]);

  useEffect(() => {
    if (selectedDate && id) {
      fetchSlots(selectedDate);
    }
  }, [selectedDate, id]);

  const fetchDoctorDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/doctors/${id}/`);
      setDoctor(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async (dateStr) => {
    setSlotsLoading(true);
    setSelectedSlot(null);
    setBookingError('');
    try {
      const res = await api.get(`/doctors/${id}/slots/?date=${dateStr}`);
      setSlots(res.data.slots || []);
    } catch (err) {
      setSlots([]);
      setBookingError(err.response?.data?.message || 'Failed to load slots for this date.');
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user.role !== 'patient' && !user.is_staff) {
      setBookingError('Only registered patients can book appointments. Please log in with a patient account.');
      return;
    }
    if (!selectedSlot) {
      setBookingError('Please select a time slot.');
      return;
    }

    setBookingLoading(true);
    setBookingError('');
    try {
      const res = await api.post('/appointments/', {
        doctor_id: doctor.id,
        appointment_date: selectedDate,
        appointment_time: selectedSlot.start_time,
        reason: reason || 'General Consultation',
      });
      setBookingSuccess(res.data);
      // Refresh slots
      fetchSlots(selectedDate);
    } catch (err) {
      const msg = err.response?.data?.appointment_time ||
                  err.response?.data?.error ||
                  err.response?.data?.detail ||
                  'Booking failed. This slot may already have been booked.';
      setBookingError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Loading doctor profile...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="empty-state">
        <h3>Doctor not found</h3>
        <button onClick={() => navigate('/doctors')} className="btn btn-primary">
          Back to Doctors
        </button>
      </div>
    );
  }

  return (
    <div className="doctor-detail-page">
      <button onClick={() => navigate('/doctors')} className="btn-back">
        <ArrowLeft size={18} /> Back to Doctor Listings
      </button>

      <div className="doctor-detail-grid">
        {/* Left Column: Doctor Profile Info */}
        <div className="doctor-main-info-card">
          <div className="doc-hero-header">
            <div className="doc-avatar-large">
              {doctor.user.first_name ? doctor.user.first_name[0] : 'D'}
            </div>
            <div>
              <h2>Dr. {doctor.user.first_name} {doctor.user.last_name || doctor.user.username}</h2>
              <span className="doctor-specialty-badge">
                {doctor.specialization?.name || 'General Medicine'}
              </span>
              <p className="doc-qualification-text">{doctor.qualification}</p>
            </div>
          </div>

          <div className="doc-stats-bar">
            <div className="doc-stat">
              <Award size={20} className="text-primary" />
              <div>
                <strong>{doctor.experience_years} Years</strong>
                <span>Experience</span>
              </div>
            </div>
            <div className="doc-stat">
              <DollarSign size={20} className="text-primary" />
              <div>
                <strong>${doctor.consultation_fee}</strong>
                <span>Consultation Fee</span>
              </div>
            </div>
            <div className="doc-stat">
              <ShieldCheck size={20} className="text-primary" />
              <div>
                <strong>Verified</strong>
                <span>Board Certified</span>
              </div>
            </div>
          </div>

          <div className="doc-section">
            <h3>About the Doctor</h3>
            <p className="doc-bio-text">
              {doctor.bio || `Dr. ${doctor.user.first_name} ${doctor.user.last_name} is dedicated to providing patient-centered healthcare with extensive clinical background in ${doctor.specialization?.name || 'medicine'}.`}
            </p>
          </div>

          <div className="doc-section">
            <h3>Clinic & Practice Location</h3>
            <div className="flex-center gap-2" style={{ justifyContent: 'flex-start', color: '#475569' }}>
              <MapPin size={20} className="text-primary" />
              <span>{doctor.clinic_address || 'Central City Healthcare Center, Suite 400'}</span>
            </div>
          </div>

          <div className="doc-section">
            <h3>Weekly Consultation Schedule</h3>
            {doctor.availabilities && doctor.availabilities.length > 0 ? (
              <div className="schedule-table">
                {doctor.availabilities.map((a) => (
                  <div key={a.id} className="schedule-row">
                    <span className="sched-day">{a.day_name}</span>
                    <span className="sched-time">
                      {a.start_time.slice(0, 5)} - {a.end_time.slice(0, 5)}
                    </span>
                    <span className="sched-duration">{a.slot_duration_minutes} min slots</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No weekly schedule published.</p>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Appointment Booking Widget */}
        <div className="booking-widget-card">
          <div className="booking-widget-header">
            <h3><Calendar size={20} /> Book an Appointment</h3>
            <p>Select date and an available consultation slot</p>
          </div>

          {bookingSuccess ? (
            <div className="booking-success-box">
              <CheckCircle size={48} className="text-success" />
              <h3>Appointment Confirmed!</h3>
              <p>Your appointment has been registered with Dr. {doctor.user.first_name} {doctor.user.last_name}.</p>
              <div className="booking-receipt">
                <div><strong>Date:</strong> {bookingSuccess.appointment_date}</div>
                <div><strong>Time:</strong> {bookingSuccess.appointment_time}</div>
                <div><strong>Status:</strong> <span className="status-badge status-pending">{bookingSuccess.status}</span></div>
                <div><strong>Fee:</strong> ${doctor.consultation_fee}</div>
              </div>
              <div className="flex-center gap-2" style={{ marginTop: '1.5rem' }}>
                <button
                  onClick={() => navigate('/patient/dashboard')}
                  className="btn btn-primary"
                >
                  View My Appointments
                </button>
                <button
                  onClick={() => {
                    setBookingSuccess(null);
                    setSelectedSlot(null);
                    setReason('');
                  }}
                  className="btn btn-outline"
                >
                  Book Another Slot
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookAppointment} className="booking-form">
              {bookingError && (
                <div className="alert alert-error flex-center gap-2">
                  <AlertCircle size={18} />
                  <span>{bookingError}</span>
                </div>
              )}

              <div className="form-group">
                <label>Appointment Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Available Time Slots for {selectedDate}</label>
                {slotsLoading ? (
                  <div className="slots-loading">
                    <Clock size={18} className="spin" /> Checking available slots...
                  </div>
                ) : slots.length === 0 ? (
                  <div className="no-slots-alert">
                    Doctor is not available on this day or all slots are booked. Please choose another date.
                  </div>
                ) : (
                  <div className="slots-grid">
                    {slots.map((slot, index) => (
                      <button
                        key={index}
                        type="button"
                        disabled={!slot.is_available}
                        className={`slot-pill ${
                          selectedSlot?.start_time === slot.start_time ? 'selected' : ''
                        } ${!slot.is_available ? 'unavailable' : ''}`}
                        onClick={() => setSelectedSlot(slot)}
                      >
                        {slot.start_time}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {selectedSlot && (
                <div className="selected-slot-banner">
                  <Clock size={16} /> Selected Slot: <strong>{selectedSlot.start_time} - {selectedSlot.end_time}</strong>
                </div>
              )}

              <div className="form-group">
                <label>Reason for Visit / Symptoms</label>
                <textarea
                  rows="3"
                  placeholder="Describe your health symptoms or consultation objective..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="fee-summary-row">
                <span>Total Consultation Fee:</span>
                <span className="fee-amount">${doctor.consultation_fee}</span>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={!selectedSlot || bookingLoading}
              >
                {bookingLoading ? 'Processing Booking...' : 'Confirm Appointment Booking'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
