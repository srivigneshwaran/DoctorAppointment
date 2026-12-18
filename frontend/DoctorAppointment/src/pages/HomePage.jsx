import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Search, Calendar, ShieldCheck, Clock, Award, Stethoscope, ChevronRight, UserCheck } from 'lucide-react';

export default function HomePage() {
  const [specializations, setSpecializations] = useState([]);
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [specsRes, docsRes] = await Promise.all([
          api.get('/doctors/specializations/'),
          api.get('/doctors/'),
        ]);
        setSpecializations(specsRes.data);
        setFeaturedDoctors(docsRes.data.slice(0, 4));
      } catch (err) {
        console.error("Failed to fetch home page data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/doctors?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <ShieldCheck size={16} /> Certified Healthcare Specialists
          </div>
          <h1 className="hero-title">
            Book Trusted Doctors <br />
            <span className="text-gradient">Anytime, Anywhere</span>
          </h1>
          <p className="hero-subtitle">
            Find the right specialist, view real-time open consultation slots, and book your verified medical appointments in just a few clicks.
          </p>

          <form onSubmit={handleSearch} className="hero-search-box">
            <div className="search-input-group">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search doctors, specializations, or clinics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary search-btn">
              Search Doctors
            </button>
          </form>

          <div className="hero-stats">
            <div className="stat-card">
              <span className="stat-number">50+</span>
              <span className="stat-label">Specialist Doctors</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">10k+</span>
              <span className="stat-label">Happy Patients</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">99.4%</span>
              <span className="stat-label">Satisfaction Rate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specializations Section */}
      <section className="section specializations-section">
        <div className="section-header">
          <h2 className="section-title">Explore by Specialization</h2>
          <p className="section-subtitle">Find doctors across a broad range of verified medical domains</p>
        </div>

        <div className="specializations-grid">
          {specializations.map((spec) => (
            <Link
              key={spec.id}
              to={`/doctors?specialization=${encodeURIComponent(spec.name)}`}
              className="spec-card"
            >
              <div className="spec-icon-wrapper">
                <Stethoscope size={28} />
              </div>
              <h3 className="spec-name">{spec.name}</h3>
              <p className="spec-desc">{spec.description || 'Comprehensive clinical care and consultation.'}</p>
              <div className="spec-action">
                <span>Find Doctors</span>
                <ChevronRight size={16} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="section how-it-works-section">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Effortless 3-step booking experience for you and your family</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <div className="step-icon"><Search size={28} /></div>
            <h3>Find Your Doctor</h3>
            <p>Filter by specialization, experience, hospital location, and consultation fees.</p>
          </div>
          <div className="step-card">
            <div className="step-number">2</div>
            <div className="step-icon"><Calendar size={28} /></div>
            <h3>Select a Live Time Slot</h3>
            <p>Check the doctor's up-to-date calendar and pick the convenient 30-min window.</p>
          </div>
          <div className="step-card">
            <div className="step-number">3</div>
            <div className="step-icon"><UserCheck size={28} /></div>
            <h3>Get Confirmed Care</h3>
            <p>Receive your instant appointment confirmation and manage notes online.</p>
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section featured-doctors-section">
        <div className="section-header-flex">
          <div>
            <h2 className="section-title">Top Rated Specialists</h2>
            <p className="section-subtitle">Experienced doctors available for booking</p>
          </div>
          <Link to="/doctors" className="btn btn-outline">
            View All Doctors <ChevronRight size={16} />
          </Link>
        </div>

        <div className="doctors-grid">
          {featuredDoctors.map((doc) => (
            <div key={doc.id} className="doctor-card">
              <div className="doctor-card-header">
                <div className="doctor-avatar-circle">
                  {doc.user.first_name ? doc.user.first_name[0] : 'D'}
                </div>
                <div className="doctor-header-info">
                  <h3 className="doctor-name">
                    Dr. {doc.user.first_name} {doc.user.last_name || doc.user.username}
                  </h3>
                  <span className="doctor-specialty-badge">
                    {doc.specialization?.name || 'General Medicine'}
                  </span>
                </div>
              </div>

              <div className="doctor-details">
                <p className="doctor-qualification">{doc.qualification}</p>
                <div className="doctor-stats-row">
                  <span><strong>{doc.experience_years}</strong> yrs exp</span>
                  <span><strong>${doc.consultation_fee}</strong> fee</span>
                </div>
                <p className="doctor-clinic-address">{doc.clinic_address || 'Central City Hospital'}</p>
              </div>

              <div className="doctor-card-footer">
                <Link to={`/doctors/${doc.id}`} className="btn btn-primary btn-block">
                  View Profile & Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
