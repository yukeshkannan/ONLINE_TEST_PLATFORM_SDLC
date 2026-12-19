import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldAlert,
  Wifi,
  Zap,
  Layers,
  Check,
  Clock,
  MapPin,
  Phone,
  Mail,
  Send
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import MainNavbar from '../components/shared/MainNavbar.jsx';
import Footer from '../components/shared/Footer.jsx';

const LandingPage = ({ onEnterPortal }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [sendingMessage, setSendingMessage] = useState(false);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingMessage(true);
    const loadingToast = toast.loading('Sending your message...');
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${baseUrl}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contactForm)
      });

      const responseData = await response.json();
      if (response.ok && responseData.success) {
        toast.success(
          `Thank you, ${contactForm.name}. Your message has been received.`,
          { id: loadingToast }
        );
        setContactForm({ name: '', email: '', message: '' });
      } else {
        toast.error(responseData.message || 'Unable to send message. Please try again later.', {
          id: loadingToast
        });
      }
    } catch (error) {
      console.error('Error submitting contact form:', error);
      toast.error('Network error. Please check your connection and try again.', {
        id: loadingToast
      });
    } finally {
      setSendingMessage(false);
    }
  };

  useEffect(() => {
    if (location.state?.openLogin) {
      Promise.resolve(navigate('/login', { replace: true })).catch((err) =>
        console.error('Navigation error:', err)
      );
    }
  }, [location, navigate]);

  const handleStartExam = () => {
    if (isAuthenticated && user?.role === 'student') {
      Promise.resolve(navigate('/student/dashboard')).catch((err) =>
        console.error('Navigation error:', err)
      );
    } else if (isAuthenticated && (user?.role === 'admin' || user?.role === 'trainer')) {
      Promise.resolve(navigate('/admin/dashboard')).catch((err) =>
        console.error('Navigation error:', err)
      );
    } else {
      Promise.resolve(navigate('/login')).catch((err) =>
        console.error('Navigation error:', err)
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen bg-[#f6f7f9] text-slate-900 font-sans overflow-x-hidden"
    >
      <MainNavbar onEnterPortal={onEnterPortal} />

      <main>
        {/* HERO: Left-aligned editorial copy + realistic exam console preview */}
        <section className="pt-28 pb-16 sm:pt-32 sm:pb-24 border-b border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
                <span className="w-1.5 h-1.5 rounded-full bg-[#004f90]" />
                <span>SDLC Assessment Platform</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-slate-900 tracking-tight leading-[1.12]">
                Online MCQ exams built for colleges and training batches.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Administer timed department tests and SDLC batch evaluations in one place — with fullscreen monitoring, local answer backup, and instant result sheets.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleStartExam}
                  className="bg-[#004f90] hover:bg-[#003c6e] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Open assessment portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  to="/admin/login"
                  className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors text-center"
                >
                  Faculty & admin login
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Fullscreen lockdown
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Offline answer backup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  CSV & Excel exports
                </span>
              </div>
            </div>

            {/* Realistic Static Exam Console Preview (no blobs, no abstract graphics) */}
            <div className="lg:col-span-6">
              <div className="bg-[#f6f7f9] border border-slate-200 rounded-xl p-3 sm:p-4 shadow-sm">
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  {/* Mock Exam Header */}
                  <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block leading-none">In progress</span>
                      <span className="text-xs font-semibold text-slate-900 truncate block mt-0.5">
                        Data Structures — Mid-Term
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 text-xs font-mono font-semibold text-slate-800 tabular-nums shrink-0">
                      <Clock className="w-3 h-3 text-[#004f90]" />
                      <span>24:18</span>
                    </div>
                  </div>

                  {/* Mock Question Body */}
                  <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-8 space-y-3 text-left">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-medium tabular-nums">Question 4 of 20</span>
                        <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-medium text-slate-700">
                          1 Mark
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] font-medium text-slate-900 leading-relaxed">
                        Which HTTP method is defined as idempotent according to RFC 9110?
                      </p>
                      <div className="space-y-1.5">
                        {[
                          { label: 'A', text: 'POST', selected: false },
                          { label: 'B', text: 'PUT', selected: true },
                          { label: 'C', text: 'CONNECT', selected: false },
                          { label: 'D', text: 'None of these', selected: false }
                        ].map((opt) => (
                          <div
                            key={opt.label}
                            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md border text-xs ${
                              opt.selected
                                ? 'bg-[#eff6ff] border-[#004f90] text-slate-900 font-medium'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 ${
                                opt.selected
                                  ? 'bg-[#004f90] text-white'
                                  : 'bg-slate-100 text-slate-500 border border-slate-200'
                              }`}
                            >
                              {opt.label}
                            </span>
                            <span>{opt.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mock Navigator Grid */}
                    <div className="hidden sm:block sm:col-span-4 border-l border-slate-100 pl-4 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700">Questions</span>
                        <span className="text-slate-400 font-mono tabular-nums">7/20</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {Array.from({ length: 12 }, (_, idx) => {
                          const num = idx + 1;
                          let cls = 'bg-white border-slate-200 text-slate-500';
                          if (num === 4) cls = 'bg-[#eff6ff] border-[#004f90] text-[#004f90] font-semibold';
                          else if (num === 6) cls = 'bg-amber-50 border-amber-300 text-amber-800';
                          else if (num <= 7) cls = 'bg-emerald-50 border-emerald-200 text-emerald-700';
                          return (
                            <span
                              key={num}
                              className={`h-6 rounded border text-[10px] font-mono tabular-nums flex items-center justify-center ${cls}`}
                            >
                              {num}
                            </span>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-slate-400 pt-1 leading-snug">
                        Keyboard: A–D select, arrows navigate, F flag.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITIES: Clean hairline 2x2 grid */}
        <section className="py-16 sm:py-20 bg-[#f6f7f9]" id="features">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-xl text-left space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                What the platform handles
              </h2>
              <p className="text-sm text-slate-600">
                Practical controls for running department exams and institute batch tests without spreadsheets or paper grading.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 overflow-hidden">
              {[
                {
                  icon: ShieldAlert,
                  title: 'Proctored exam sessions',
                  body: 'Fullscreen enforcement with timestamped tab-switch logs. Three violations auto-submit the paper, and admins can clear attempts for authorized retakes.'
                },
                {
                  icon: Wifi,
                  title: 'Resilient to connection drops',
                  body: 'Answers stay cached locally in the browser as students work. If lab Wi-Fi drops, responses remain intact until connectivity returns.'
                },
                {
                  icon: Zap,
                  title: 'Instant scoring & reports',
                  body: 'Automatic grading against answer keys the moment a test ends. Review question breakdowns on screen or export multi-sheet Excel and CSV reports.'
                },
                {
                  icon: Layers,
                  title: 'Separate college & SDLC tracks',
                  body: 'Manage college departments, academic years, and batches alongside SDLC training courses and branch centers inside one admin panel.'
                }
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={`p-6 sm:p-7 text-left space-y-2.5 ${
                      idx >= 2 ? 'md:border-t md:border-slate-200' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#004f90] shrink-0" />
                      <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6.5">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* WORKFLOW: Clean 3-column horizontal row */}
        <section className="py-16 sm:py-20 bg-white border-y border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-xl text-left space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                How an exam runs
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  num: '01',
                  title: 'Build and assign',
                  body: 'Add questions manually or import from TXT/PDF, set duration and pass mark, and target specific departments, years, or SDLC courses.'
                },
                {
                  num: '02',
                  title: 'Students take the exam',
                  body: 'Candidates sign in, enter fullscreen mode, and answer randomized questions with keyboard shortcuts and live countdown timer.'
                },
                {
                  num: '03',
                  title: 'Review and export',
                  body: 'Check submitted vs pending rosters, inspect proctoring events, release results when ready, or export Excel and CSV sheets.'
                }
              ].map((step) => (
                <div key={step.num} className="space-y-2 text-left border-t border-slate-200 pt-5">
                  <span className="text-xs font-mono font-semibold text-[#004f90]">{step.num}</span>
                  <h3 className="text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section className="py-16 sm:py-20 bg-[#f6f7f9]" id="contact">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-6 text-left">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                    Get in touch
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Questions about onboarding a college department, scheduling batch exams, or technical support? Send us a message.
                  </p>
                </div>

                <div className="space-y-4 text-xs text-slate-600">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#004f90] mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-slate-900 block font-semibold">Head office</strong>
                      <span className="text-slate-500 leading-relaxed">
                        1st Floor, V.V Towers, Opp LGB Petrol Bunk, Kovai Road, Karur - 639002
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#004f90] shrink-0" />
                    <a href="tel:+919842662681" className="text-slate-700 hover:text-[#004f90] font-medium">
                      +91 98426 62681
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#004f90] shrink-0" />
                    <a href="mailto:info@sdlcskills.com" className="text-slate-700 hover:text-[#004f90] font-medium">
                      info@sdlcskills.com
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-left">
                      <label htmlFor="landing-contact-name" className="text-xs font-medium text-slate-700 block">
                        Full name
                      </label>
                      <input
                        id="landing-contact-name"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full h-10 px-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                        placeholder="Your name"
                        type="text"
                      />
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label htmlFor="landing-contact-email" className="text-xs font-medium text-slate-700 block">
                        Email address
                      </label>
                      <input
                        id="landing-contact-email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full h-10 px-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                        placeholder="name@college.edu"
                        type="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label htmlFor="landing-contact-message" className="text-xs font-medium text-slate-700 block">
                      Message
                    </label>
                    <textarea
                      id="landing-contact-message"
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full p-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors resize-y"
                      placeholder="How can we help?"
                      rows="3"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sendingMessage}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#004f90] hover:bg-[#003c6e] text-white font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sendingMessage ? 'Sending...' : 'Send message'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer onEnterPortal={onEnterPortal} />
    </motion.div>
  );
};

export default LandingPage;
