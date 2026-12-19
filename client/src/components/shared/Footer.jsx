import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Phone, Mail, MapPin, Globe, ExternalLink } from 'lucide-react';

const Footer = ({ onEnterPortal }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleStartExam = () => {
    if (isAuthenticated && user?.role === 'student') {
      if (onEnterPortal) {
        onEnterPortal();
      } else {
        Promise.resolve(navigate('/student/dashboard')).catch((err) =>
          console.error('Navigation error:', err)
        );
      }
    } else {
      Promise.resolve(navigate('/login')).catch((err) =>
        console.error('Navigation error:', err)
      );
    }
  };

  return (
    <footer className="bg-white border-t border-slate-200 pt-14 pb-8 px-4 sm:px-6 lg:px-8 w-full text-slate-600">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4 text-left">
            <Link to="/" className="inline-block">
              <img
                alt="SDLC Assessment Platform"
                className="h-9 w-auto object-contain"
                src="/logo.png"
              />
            </Link>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xs">
              Online MCQ assessment platform for college departments and SDLC training centers.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://sdlcskills.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#004f90] hover:border-slate-300 transition-colors"
                title="Official Website"
              >
                <Globe className="h-4 w-4" />
              </a>

              <a
                href="https://www.linkedin.com/in/sdlc-skill-development-learning-centre-karur-a633a0294"
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#004f90] hover:border-slate-300 transition-colors"
                title="LinkedIn"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect x="2" y="9" width="4" height="12"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </a>

              <a
                href="mailto:info@sdlcskills.com"
                className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#004f90] hover:border-slate-300 transition-colors"
                title="Email Support"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Portal */}
          <div className="lg:col-span-2 lg:col-start-6 text-left space-y-3">
            <h4 className="text-xs font-semibold text-slate-900">Portal</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={handleStartExam}
                  className="text-slate-500 hover:text-[#004f90] transition-colors cursor-pointer bg-transparent border-none p-0 text-left"
                >
                  Start assessment
                </button>
              </li>
              <li>
                <Link
                  to={isAuthenticated && user?.role === 'student' ? '/student/dashboard' : '/login'}
                  className="text-slate-500 hover:text-[#004f90] transition-colors"
                >
                  {isAuthenticated && user?.role === 'student' ? 'Student dashboard' : 'Student login'}
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-slate-500 hover:text-[#004f90] transition-colors">
                  Faculty & admin login
                </Link>
              </li>
            </ul>
          </div>

          {/* Links */}
          <div className="lg:col-span-2 text-left space-y-3">
            <h4 className="text-xs font-semibold text-slate-900">Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  to="/"
                  className={`transition-colors ${
                    location.pathname === '/' ? 'text-[#004f90] font-semibold' : 'text-slate-500 hover:text-[#004f90]'
                  }`}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className={`transition-colors ${
                    location.pathname === '/about' ? 'text-[#004f90] font-semibold' : 'text-slate-500 hover:text-[#004f90]'
                  }`}
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className={`transition-colors ${
                    location.pathname === '/contact' ? 'text-[#004f90] font-semibold' : 'text-slate-500 hover:text-[#004f90]'
                  }`}
                >
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href="https://sdlcskills.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-[#004f90] transition-colors inline-flex items-center gap-1"
                >
                  <span>sdlcskills.com</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Headquarters */}
          <div className="lg:col-span-3 text-left space-y-3">
            <h4 className="text-xs font-semibold text-slate-900">Office</h4>
            <ul className="space-y-2.5 text-xs text-slate-500 leading-relaxed">
              <li className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#004f90] mt-0.5 shrink-0" />
                <span>1st Floor, V.V Towers, Opp LGB Petrol Bunk, Kovai Road, Karur - 639002</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#004f90] shrink-0" />
                <a href="tel:+919842662681" className="hover:text-[#004f90] text-slate-700 font-medium">
                  +91 98426 62681
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#004f90] shrink-0" />
                <a href="mailto:info@sdlcskills.com" className="hover:text-[#004f90] text-slate-700 font-medium">
                  info@sdlcskills.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6 text-xs text-slate-400">
          &copy; 2026 SDLC Skill Development Learning Centre. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
