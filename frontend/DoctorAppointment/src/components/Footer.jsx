import { Stethoscope, Heart, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-col">
          <div className="flex-center gap-2 brand-logo" style={{ justifyContent: 'flex-start', marginBottom: '1rem' }}>
            <div className="brand-icon">
              <Stethoscope size={22} />
            </div>
            <span className="brand-name" style={{ color: '#fff' }}>Medi<span style={{ color: '#f472b6' }}>Care</span></span>
          </div>
          <p className="footer-text">
            Connecting patients with certified medical specialists effortlessly. Book appointments, manage health schedules, and receive compassionate care.
          </p>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul className="footer-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/doctors">Find Doctors</Link></li>
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/register">Create Account</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Specializations</h4>
          <ul className="footer-links">
            <li>Cardiology</li>
            <li>Dermatology</li>
            <li>Pediatrics</li>
            <li>Neurology</li>
            <li>General Medicine</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Emergency Support</h4>
          <div className="contact-item">
            <Phone size={16} />
            <span>+1 (800) 555-CARE (24/7)</span>
          </div>
          <div className="contact-item">
            <Mail size={16} />
            <span>support@medicare.com</span>
          </div>
          <div className="contact-item">
            <MapPin size={16} />
            <span>100 Health Ave, Medical District</span>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} MediCare Appointments. All rights reserved.</p>
      </div>
    </footer>
  );
}
