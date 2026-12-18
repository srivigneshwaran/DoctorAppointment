import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, User, Calendar, LogOut, LayoutDashboard, Shield } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin' || user.is_staff) return '/admin/dashboard';
    if (user.role === 'doctor') return '/doctor/dashboard';
    return '/patient/dashboard';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">
            <Stethoscope size={24} />
          </div>
          <span className="brand-name">Medi<span className="text-primary">Care</span></span>
        </Link>

        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/doctors" className="nav-link">Find Doctors</Link>

          {isAuthenticated ? (
            <>
              <Link to={getDashboardPath()} className="nav-link flex-center gap-1">
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
              {user?.role === 'patient' && (
                <Link to="/patient/appointments" className="nav-link flex-center gap-1">
                  <Calendar size={16} />
                  <span>My Appointments</span>
                </Link>
              )}
              <Link to="/profile" className="nav-link flex-center gap-1">
                <User size={16} />
                <span>Profile</span>
              </Link>
              <div className="user-pill">
                <span className={`role-badge role-${user?.role || 'patient'}`}>
                  {user?.role?.toUpperCase()}
                </span>
                <span className="username">
                  {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username}
                </span>
                <button onClick={handleLogout} className="btn-icon" title="Logout">
                  <LogOut size={16} />
                </button>
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline">Log In</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
