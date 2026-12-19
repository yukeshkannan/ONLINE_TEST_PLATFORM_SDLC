import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import ClockLoader from '../shared/ClockLoader.jsx';

const StudentLogin = ({ onClose, onAdminRedirect }) => {
  const { loginStudent } = useAuth();
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState('college');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      return toast.error(
        loginType === 'college'
          ? 'Please enter your college email address and password.'
          : 'Please enter your email address and password.'
      );
    }

    setIsSubmitting(true);
    try {
      await loginStudent(identifier.trim(), password, false, loginType);
      toast.success('Signed in. Loading your dashboard...');
      await Promise.resolve(navigate('/student/dashboard'));
    } catch (err) {
      toast.error(err || 'Sign in failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCollege = loginType === 'college';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full min-h-screen flex flex-col lg:flex-row bg-[#f6f7f9] text-slate-900 font-sans"
    >
      {/* Left Brand Panel: Calm deep academic navy */}
      <div className="lg:w-[44%] w-full bg-[#0b2545] text-white p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)',
            backgroundSize: '44px 44px'
          }}
        />

        <div className="relative z-10">
          <div className="inline-flex bg-white rounded-lg px-3.5 py-2">
            <img
              alt="SDLC Skill Development Learning Centre"
              className="h-8 w-auto object-contain"
              src="/logo.png"
            />
          </div>
        </div>

        <div className="relative z-10 my-12 lg:my-0 space-y-5 max-w-md text-left">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug text-white">
            Student Examination Portal
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Access your scheduled MCQ assessments, take exams in fullscreen mode, and view released scorecards.
          </p>
          <ul className="space-y-2 text-xs text-slate-300 pt-2">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Answers are saved locally during network drops</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Keyboard shortcuts: A–D answer, arrows move, F flag</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 hidden lg:block text-xs text-slate-400">
          &copy; 2026 SDLC Skill Development Learning Centre
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:w-[56%] w-full flex flex-col justify-center items-center p-6 sm:p-12 lg:p-16">
        <div className="w-full max-w-[420px] space-y-6 text-left">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Select your portal track and enter your credentials.
            </p>
          </div>

          {/* Clean Portal Track Switcher */}
          <div className="p-0.5 bg-slate-200/70 border border-slate-200 rounded-lg flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                setLoginType('college');
                setIdentifier('');
                setPassword('');
              }}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                isCollege
                  ? 'bg-white text-[#004f90] font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              College portal
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginType('institute');
                setIdentifier('');
                setPassword('');
              }}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                !isCollege
                  ? 'bg-white text-amber-800 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              SDLC portal
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="student-login-email" className="text-xs font-medium text-slate-700 block">
                  {isCollege ? 'College email address' : 'Email address'}
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-login-email"
                    required
                    type="email"
                    placeholder={isCollege ? 'student@college.edu' : 'name@gmail.com'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    disabled={isSubmitting}
                    autoComplete="email"
                    className="w-full h-10 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="student-login-password" className="text-xs font-medium text-slate-700 block">
                  {isCollege ? 'Password (roll number)' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-login-password"
                    required
                    type={showPassword ? 'text' : 'password'}
                    placeholder={isCollege ? 'e.g. CS23001' : 'Enter your password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                    autoComplete="current-password"
                    className="w-full h-10 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end text-xs">
                <button
                  type="button"
                  onClick={() =>
                    toast('Please contact your institute center or college administrator to reset your credentials.')
                  }
                  className="font-medium text-[#004f90] hover:underline cursor-pointer"
                >
                  Need help signing in?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 bg-[#004f90] hover:bg-[#003c6e] text-white rounded-lg font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center"
              >
                {isSubmitting ? (
                  <ClockLoader size="xs" color="#ffffff" />
                ) : (
                  `Sign in to ${isCollege ? 'College portal' : 'SDLC portal'}`
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-9 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to home</span>
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-500">
            Faculty or trainer?{' '}
            <button
              type="button"
              onClick={onAdminRedirect}
              className="font-semibold text-[#004f90] hover:underline cursor-pointer"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default StudentLogin;
