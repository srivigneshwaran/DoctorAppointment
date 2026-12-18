import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Search, Filter, Stethoscope, MapPin, DollarSign, Award, Calendar } from 'lucide-react';

export default function DoctorListingPage() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);

  const currentSearch = searchParams.get('search') || '';
  const currentSpec = searchParams.get('specialization') || '';

  const [searchInput, setSearchInput] = useState(currentSearch);

  useEffect(() => {
    fetchSpecializations();
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [searchParams]);

  const fetchSpecializations = async () => {
    try {
      const res = await api.get('/doctors/specializations/');
      setSpecializations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      let query = [];
      if (currentSearch) query.push(`search=${encodeURIComponent(currentSearch)}`);
      if (currentSpec) query.push(`specialization=${encodeURIComponent(currentSpec)}`);
      const qs = query.length > 0 ? `?${query.join('&')}` : '';
      const res = await api.get(`/doctors/${qs}`);
      setDoctors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchInput) {
      params.set('search', searchInput);
    } else {
      params.delete('search');
    }
    setSearchParams(params);
  };

  const handleSpecSelect = (specName) => {
    const params = new URLSearchParams(searchParams);
    if (currentSpec === specName) {
      params.delete('specialization');
    } else {
      params.set('specialization', specName);
    }
    setSearchParams(params);
  };

  return (
    <div className="doctor-listing-page">
      <div className="page-header">
        <h1>Find Healthcare Specialists</h1>
        <p>Book instant appointments with accredited doctors and medical specialists.</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="search-filter-container">
        <form onSubmit={handleSearchSubmit} className="search-bar-form">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search by doctor name, credentials, clinic..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        <div className="spec-filters-scroll">
          <button
            type="button"
            className={`filter-chip ${!currentSpec ? 'active' : ''}`}
            onClick={() => handleSpecSelect('')}
          >
            All Specializations
          </button>
          {specializations.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`filter-chip ${currentSpec === s.name ? 'active' : ''}`}
              onClick={() => handleSpecSelect(s.name)}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <p>Finding available doctors...</p>
        </div>
      ) : doctors.length === 0 ? (
        <div className="empty-state">
          <Stethoscope size={48} className="text-muted" />
          <h3>No doctors found</h3>
          <p>Try adjusting your search query or selecting a different specialization filter.</p>
          <button
            onClick={() => {
              setSearchInput('');
              setSearchParams({});
            }}
            className="btn btn-outline"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="doctors-grid">
          {doctors.map((doc) => (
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

                <div className="doctor-meta-items">
                  <div className="meta-item">
                    <Award size={16} />
                    <span>{doc.experience_years} years clinical experience</span>
                  </div>
                  <div className="meta-item">
                    <DollarSign size={16} />
                    <span><strong>${doc.consultation_fee}</strong> consultation fee</span>
                  </div>
                  <div className="meta-item">
                    <MapPin size={16} />
                    <span>{doc.clinic_address || 'Central City Healthcare Clinic'}</span>
                  </div>
                </div>

                {doc.availabilities && doc.availabilities.length > 0 && (
                  <div className="schedule-summary">
                    <Calendar size={14} />
                    <span>
                      Available on {doc.availabilities.map((a) => a.day_name.slice(0, 3)).join(', ')}
                    </span>
                  </div>
                )}
              </div>

              <div className="doctor-card-footer">
                <Link to={`/doctors/${doc.id}`} className="btn btn-primary btn-block">
                  View Profile & Book Slot
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
