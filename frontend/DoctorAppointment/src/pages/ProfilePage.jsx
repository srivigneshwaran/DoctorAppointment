import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, MapPin, Activity, AlertCircle, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    // Patient specific
    gender: 'male',
    blood_group: 'O+',
    address: '',
    emergency_contact: '',
    medical_history: '',
    // Doctor specific
    qualification: '',
    experience_years: 1,
    consultation_fee: 50.00,
    bio: '',
    clinic_address: '',
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      if (user.role === 'patient') {
        const res = await api.get('/patients/profile/me/');
        setProfileData((prev) => ({
          ...prev,
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          phone: user.phone || '',
          gender: res.data.gender || 'male',
          blood_group: res.data.blood_group || '',
          address: res.data.address || '',
          emergency_contact: res.data.emergency_contact || '',
          medical_history: res.data.medical_history || '',
        }));
      } else if (user.role === 'doctor') {
        const res = await api.get('/doctors/profile/me/');
        setProfileData((prev) => ({
          ...prev,
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          phone: user.phone || '',
          qualification: res.data.qualification || '',
          experience_years: res.data.experience_years || 1,
          consultation_fee: res.data.consultation_fee || 50.00,
          bio: res.data.bio || '',
          clinic_address: res.data.clinic_address || '',
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      if (user.role === 'patient') {
        await api.put('/patients/profile/me/', profileData);
      } else if (user.role === 'doctor') {
        await api.put('/doctors/profile/me/', profileData);
      }
      await refreshUser();
      setMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Your Profile Settings</h1>
        <p>Keep your contact and profile details up to date</p>
      </div>

      <div className="auth-card auth-card-wide" style={{ margin: '0 auto', textAlign: 'left' }}>
        {msg.text && (
          <div className={`alert alert-${msg.type} flex-center gap-2`} style={{ marginBottom: '1.5rem' }}>
            {msg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{msg.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row-2">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                name="first_name"
                value={profileData.first_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="last_name"
                value={profileData.last_name}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="text"
                name="phone"
                value={profileData.phone}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Email (Read-only)</label>
              <input type="email" disabled value={user?.email || ''} />
            </div>
          </div>

          {user?.role === 'patient' && (
            <>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Gender</label>
                  <select name="gender" value={profileData.gender} onChange={handleChange}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <input
                    type="text"
                    name="blood_group"
                    placeholder="e.g. O+, A-, B+"
                    value={profileData.blood_group}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Home Address</label>
                  <input
                    type="text"
                    name="address"
                    value={profileData.address}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Emergency Contact Phone</label>
                  <input
                    type="text"
                    name="emergency_contact"
                    value={profileData.emergency_contact}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Medical History & Known Allergies</label>
                <textarea
                  rows="3"
                  name="medical_history"
                  value={profileData.medical_history}
                  onChange={handleChange}
                ></textarea>
              </div>
            </>
          )}

          {user?.role === 'doctor' && (
            <>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Qualifications</label>
                  <input
                    type="text"
                    name="qualification"
                    value={profileData.qualification}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Experience (Years)</label>
                  <input
                    type="number"
                    name="experience_years"
                    value={profileData.experience_years}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Consultation Fee ($ USD)</label>
                  <input
                    type="number"
                    step="5"
                    name="consultation_fee"
                    value={profileData.consultation_fee}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Clinic Address</label>
                  <input
                    type="text"
                    name="clinic_address"
                    value={profileData.clinic_address}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Professional Bio</label>
                <textarea
                  rows="3"
                  name="bio"
                  value={profileData.bio}
                  onChange={handleChange}
                ></textarea>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
