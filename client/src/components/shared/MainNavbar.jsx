import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { X, Menu, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MainNavbar = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const safeNavigate = (path) => {
    Promise.resolve(navigate(path)).catch((err) => console.error('Navigation error:', err));
  };

  const isStaff = isAuthenticated && (user?.role === 'admin' || user?.role === 'trainer' || user?.role === 'faculty');
  const isStudent = isAuthenticated && user?.role === 'student';

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' }
  ];

  return (
    <nav
      id="navbar"
      className={`fixed top-0 left-0 right-0 z-[100] transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-white/95 backdrop-blur-sm border-slate-200'
          : 'bg-white border-slate-200/80'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
        <Link to="/" className="flex items-center shrink-0">
          <img
            alt="SDLC Assessment Portal"
            className="h-8 sm:h-9 w-auto object-contain"
            src="/logo.png"
          />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-6">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm transition-colors ${
                    active
                      ? 'font-semibold text-[#004f90]'
                      : 'font-medium text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {isStudent ? (
            <button
              type="button"
              onClick={() => safeNavigate('/student/dashboard')}
              className="bg-[#004f90] hover:bg-[#003c6e] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : isStaff ? (
            <button
              type="button"
              onClick={() => safeNavigate('/admin/dashboard')}
              className="bg-[#004f90] hover:bg-[#003c6e] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Admin panel</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => safeNavigate('/login')}
              className="bg-[#004f90] hover:bg-[#003c6e] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Sign in
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm py-1.5 border-b border-slate-100 ${
                    location.pathname === link.to
                      ? 'font-semibold text-[#004f90]'
                      : 'font-medium text-slate-600'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  safeNavigate(isStudent ? '/student/dashboard' : isStaff ? '/admin/dashboard' : '/login');
                }}
                className="bg-[#004f90] hover:bg-[#003c6e] text-white w-full py-2.5 rounded-lg text-sm font-semibold text-center cursor-pointer inline-flex items-center justify-center gap-1.5 mt-1"
              >
                <span>{isStudent ? 'Dashboard' : isStaff ? 'Admin panel' : 'Sign in'}</span>
                {(isStudent || isStaff) && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default MainNavbar;
