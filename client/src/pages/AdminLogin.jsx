import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api.js';
import ClockLoader from '../components/shared/ClockLoader.jsx';

const AdminLogin = () => {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot password flow states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1);
  const [otpLoading, setOtpLoading] = useState(false);
  const [forgotShowPassword, setForgotShowPassword] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      return toast.error('Please enter your registered faculty email address.');
    }

    setOtpLoading(true);
    const loader = toast.loading('Sending verification code...');
    try {
      await api.post('/auth/admin/forgot-password', { email: forgotEmail.trim() });
      toast.success('If an account exists for this email, a verification code has been sent.', { id: loader });
      setForgotStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send verification code.', { id: loader });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      return toast.error('Please enter the 6-digit verification code.');
    }

    setOtpLoading(true);
    const loader = toast.loading('Verifying code...');
    try {
      await api.post('/auth/admin/verify-otp', { email: forgotEmail.trim(), otp: otp.trim() });
      toast.success('Code verified.', { id: loader });
      setForgotStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired code.', { id: loader });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || !confirmNewPassword) {
      return toast.error('Please fill in both password fields.');
    }
    if (newPassword !== confirmNewPassword) {
      return toast.error('Passwords do not match.');
    }
    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/\d/.test(newPassword) ||
      !/[^A-Za-z0-9]/.test(newPassword)
    ) {
      return toast.error('Password must be 8+ chars with uppercase, lowercase, number, and special character.');
    }

    setOtpLoading(true);
    const loader = toast.loading('Updating password...');
    try {
      await api.post('/auth/admin/reset-password', {
        email: forgotEmail.trim(),
        otp: otp.trim(),
        newPassword
      });
      toast.success('Password updated. You can now sign in.', { id: loader });
      setShowForgotModal(false);
      setForgotEmail('');
      setOtp('');
      setNewPassword('');
      setConfirmNewPassword('');
      setForgotStep(1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password.', { id: loader });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      return toast.error('Please enter both your email address and password.');
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await loginAdmin(email.trim(), password, rememberMe);
      if (loggedUser?.role === 'trainer') {
        toast.success(`Welcome back, ${loggedUser.name}.`);
      } else {
        toast.success('Welcome back.');
      }
      await Promise.resolve(navigate('/admin/dashboard'));
    } catch (err) {
      toast.error(err || 'Sign in failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full min-h-screen flex flex-col lg:flex-row bg-[#f6f7f9] text-slate-900 font-sans"
    >
      {/* Left Brand Panel: Calm academic navy (matches #004f90 admin UI) */}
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
            Faculty & Admin Portal
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Create timed MCQ exams, manage College and SDLC rosters, review proctoring logs, and export graded results.
          </p>
          <ul className="space-y-2 text-xs text-slate-300 pt-2">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Dual-track control for College & SDLC batches</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Instant grading with Excel and CSV exports</span>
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
              Use your faculty or administrator account to continue.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-login-email" className="text-xs font-medium text-slate-700 block">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-login-email"
                    required
                    type="email"
                    placeholder="admin@sdlc.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    autoComplete="email"
                    className="w-full h-10 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-login-password" className="text-xs font-medium text-slate-700 block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-login-password"
                    required
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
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

              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-[#004f90] focus:ring-[#004f90] h-4 w-4 cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setForgotStep(1);
                    setForgotEmail('');
                    setOtp('');
                    setNewPassword('');
                    setConfirmNewPassword('');
                    setShowForgotModal(true);
                  }}
                  className="font-medium text-[#004f90] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 bg-[#004f90] hover:bg-[#003c6e] text-white rounded-lg font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center"
              >
                {isSubmitting ? <ClockLoader size="xs" color="#ffffff" /> : 'Sign in'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full h-9 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to home</span>
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-500">
            Taking an exam?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-semibold text-[#004f90] hover:underline cursor-pointer"
            >
              Student portal
            </button>
          </p>
        </div>
      </div>

      {/* Forgot Password OTP Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !otpLoading && setShowForgotModal(false)}
              className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px] z-[2000] cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 m-auto max-w-[420px] w-[92%] h-fit bg-white rounded-xl p-6 shadow-xl border border-slate-200 space-y-5 z-[2100] text-left font-sans"
            >
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <h4 className="text-base font-bold text-slate-900">Reset password</h4>
                <button
                  type="button"
                  onClick={() => !otpLoading && setShowForgotModal(false)}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {forgotStep === 1 && (
                <form onSubmit={handleSendOTP} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your registered email address. We will send a 6-digit verification code.
                  </p>
                  <div className="space-y-1.5">
                    <label htmlFor="admin-forgot-email" className="text-xs font-medium text-slate-700 block">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-forgot-email"
                        required
                        type="email"
                        placeholder="name@college.edu"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        disabled={otpLoading}
                        className="w-full h-10 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg pl-9 pr-3 text-sm text-slate-900 outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full h-10 bg-[#004f90] hover:bg-[#003c6e] text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center"
                  >
                    {otpLoading ? <ClockLoader size="xs" color="#ffffff" /> : 'Send verification code'}
                  </button>
                </form>
              )}

              {forgotStep === 2 && (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter the 6-digit code sent to <strong className="text-slate-900">{forgotEmail}</strong>.
                  </p>
                  <div className="space-y-1.5">
                    <label htmlFor="admin-forgot-otp" className="text-xs font-medium text-slate-700 block">
                      Verification code
                    </label>
                    <input
                      id="admin-forgot-otp"
                      required
                      type="text"
                      placeholder="000000"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      disabled={otpLoading}
                      className="w-full h-11 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg text-base tracking-[0.4em] text-center font-mono font-semibold text-slate-900 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full h-10 bg-[#004f90] hover:bg-[#003c6e] text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center"
                  >
                    {otpLoading ? <ClockLoader size="xs" color="#ffffff" /> : 'Verify code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    disabled={otpLoading}
                    className="w-full h-9 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg font-medium text-xs transition-colors cursor-pointer"
                  >
                    Back to email
                  </button>
                </form>
              )}

              {forgotStep === 3 && (
                <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                  <p className="text-xs text-slate-600">Set a new password for your account.</p>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label htmlFor="admin-reset-new-password" className="text-xs font-medium text-slate-700 block">
                        New password
                      </label>
                      <div className="relative">
                        <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="admin-reset-new-password"
                          required
                          type={forgotShowPassword ? 'text' : 'password'}
                          placeholder="8+ chars (A-Z, a-z, 0-9, symbol)"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          disabled={otpLoading}
                          className="w-full h-10 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg pl-9 pr-10 text-sm text-slate-900 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setForgotShowPassword(!forgotShowPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {forgotShowPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="admin-reset-confirm-password" className="text-xs font-medium text-slate-700 block">
                        Confirm password
                      </label>
                      <div className="relative">
                        <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="admin-reset-confirm-password"
                          required
                          type={forgotShowPassword ? 'text' : 'password'}
                          placeholder="Re-enter password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          disabled={otpLoading}
                          className="w-full h-10 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg pl-9 pr-3 text-sm text-slate-900 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full h-10 bg-[#004f90] hover:bg-[#003c6e] text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center"
                  >
                    {otpLoading ? <ClockLoader size="xs" color="#ffffff" /> : 'Update password'}
                  </button>
                </form>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminLogin;
