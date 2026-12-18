import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { UserPlus, User, Stethoscope, AlertCircle, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
  const [role, setRole] = useState('patient'); // 'patient' or 'doctor'
  const [specializations, setSpecializations] = useState([]);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    password: '',
    confirm_password: '',
    // Doctor specific fields
    specialization_id: '',
    qualification: '',
    experience_years: 1,
    consultation_fee: 50.00,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/doctors/specializations/')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : (res.data?.results || []);
        setSpecializations(list);
        if (list.length > 0) {
          setFormData((prev) => ({ ...prev, specialization_id: list[0].id }));
        }
      })
      .catch((err) => console.error("Error loading specializations", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        username: formData.username,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone,
        password: formData.password,
        confirm_password: formData.confirm_password,
        role,
      };
      if (role === 'doctor') {
        payload.specialization_id = formData.specialization_id ? Number(formData.specialization_id) : null;
        payload.qualification = formData.qualification;
        payload.experience_years = Number(formData.experience_years) || 1;
        payload.consultation_fee = Number(formData.consultation_fee) || 50.00;
      }
      const user = await register(payload);
      if (user.role === 'doctor') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    } catch (err) {
      const errData = err.response?.data;
      if (errData) {
        const msg = Object.entries(errData)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(' ') : val}`)
          .join(' | ');
        setError(msg);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <UserPlus size={24} />
          </div>
          <h2>Create Your Account</h2>
          <p>Join the MediCare platform as a Patient or Healthcare Practitioner</p>

          <div className="role-switch-container">
            <button
              type="button"
              className={`role-switch-btn ${role === 'patient' ? 'active' : ''}`}
              onClick={() => setRole('patient')}
            >
              <User size={18} />
              <span>I am a Patient</span>
            </button>
            <button
              type="button"
              className={`role-switch-btn ${role === 'doctor' ? 'active' : ''}`}
              onClick={() => setRole('doctor')}
            >
              <Stethoscope size={18} />
              <span>I am a Doctor</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error flex-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row-2">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                name="first_name"
                required
                placeholder="e.g. John"
                value={formData.first_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="last_name"
                required
                placeholder="e.g. Doe"
                value={formData.last_name}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                required
                placeholder="Choose unique username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                required
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="text"
              name="phone"
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          {/* Doctor-only profile details */}
          {role === 'doctor' && (
            <div className="doctor-extra-box">
              <h4 className="flex-center gap-1" style={{ justifyContent: 'flex-start', marginBottom: '0.75rem' }}>
                <Stethoscope size={18} /> Medical Practitioner Credentials
              </h4>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Specialization</label>
                  <select
                    name="specialization_id"
                    value={formData.specialization_id}
                    onChange={handleChange}
                  >
                    {specializations.map((spec) => (
                      <option key={spec.id} value={spec.id}>
                        {spec.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Qualification Degrees</label>
                  <input
                    type="text"
                    name="qualification"
                    required
                    placeholder="e.g. MBBS, MD (Cardiology)"
                    value={formData.qualification}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    name="experience_years"
                    value={formData.experience_years}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Consultation Fee ($ USD)</label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    name="consultation_fee"
                    value={formData.consultation_fee}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-row-2">
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                required
                minLength="6"
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirm_password"
                required
                minLength="6"
                placeholder="Repeat password"
                value={formData.confirm_password}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating Account...' : `Register as ${role === 'doctor' ? 'Doctor' : 'Patient'}`}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
