import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Key, Mail, AlertCircle, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(usernameOrEmail, password);
      if (user.role === 'admin' || user.is_staff) {
        navigate('/admin/dashboard');
      } else if (user.role === 'doctor') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.non_field_errors?.[0] ||
        'Invalid username/email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (username, pwd) => {
    setUsernameOrEmail(username);
    setPassword(pwd);
    setError('');
    setLoading(true);
    try {
      const user = await login(username, pwd);
      if (user.role === 'admin' || user.is_staff) {
        navigate('/admin/dashboard');
      } else if (user.role === 'doctor') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    } catch (err) {
      setError('Demo login failed. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <LogIn size={24} />
          </div>
          <h2>Welcome Back</h2>
          <p>Sign in to manage your appointments and healthcare</p>
        </div>

        {error && (
          <div className="alert alert-error flex-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Username or Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} />
              <input
                type="text"
                required
                placeholder="Enter email or username"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Key size={18} />
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-logins-box">
          <div className="demo-title flex-center gap-1">
            <Sparkles size={16} /> Quick Demo Logins
          </div>
          <div className="demo-buttons-grid">
            <button
              type="button"
              className="btn-demo"
              onClick={() => handleDemoLogin('john_doe', 'Patient@123')}
            >
              Patient: <strong>john_doe</strong>
            </button>
            <button
              type="button"
              className="btn-demo"
              onClick={() => handleDemoLogin('dr_sarah', 'Doctor@123')}
            >
              Doctor: <strong>dr_sarah</strong>
            </button>
            <button
              type="button"
              className="btn-demo"
              onClick={() => handleDemoLogin('admin', 'Admin@123')}
            >
              Admin: <strong>admin</strong>
            </button>
          </div>
        </div>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register" className="auth-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
