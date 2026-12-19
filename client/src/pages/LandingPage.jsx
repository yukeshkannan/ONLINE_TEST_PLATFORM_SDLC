import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Zap, 
  Wifi, 
  BarChart3, 
  Layers, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  Send,
  Award,
  Users,
  Check,
  ShieldAlert,
  GraduationCap,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import MainNavbar from '../components/shared/MainNavbar.jsx';
import Footer from '../components/shared/Footer.jsx';

// Scroll-triggered Animated Number Counter Component
const AnimatedCounter = ({ target, duration = 1800, prefix = '', suffix = '', decimals = 0 }) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  useEffect(() => {
    if (!hasAnimated) return;

    const end = Number.parseFloat(target);
    const startTime = performance.now();

    const updateCounter = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = easeOut * end;
      
      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(updateCounter);
  }, [hasAnimated, target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {decimals > 0 ? count.toFixed(decimals) : Math.floor(count).toLocaleString()}
      {suffix}
    </span>
  );
};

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
    const loadingToast = toast.loading("Sending your message...");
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
        toast.success(`Thank you, ${contactForm.name}. Your message has been received successfully.`, { id: loadingToast });
        setContactForm({ name: '', email: '', message: '' });
      } else {
        toast.error(responseData.message || "Unable to send message. Please try again later.", { id: loadingToast });
      }
    } catch (error) {
      console.error("Error submitting contact form:", error);
      toast.error("Network error. Please check your connection and try again.", { id: loadingToast });
    } finally {
      setSendingMessage(false);
    }
  };

  useEffect(() => {
    if (location.state?.openLogin) {
      Promise.resolve(navigate('/login', { replace: true })).catch((err) => console.error('Navigation error:', err));
    }
  }, [location, navigate]);

  const handleStartExam = () => {
    if (isAuthenticated && user?.role === 'student') {
      Promise.resolve(navigate('/student/dashboard')).catch((err) => console.error('Navigation error:', err));
    } else {
      Promise.resolve(navigate('/login')).catch((err) => console.error('Navigation error:', err));
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-[#F7931A]/20 selection:text-slate-900 relative overflow-x-hidden"
    >
      <MainNavbar onEnterPortal={onEnterPortal} />

      <main className="relative">
        
        {/* Background Ambient Gradient Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[700px] pointer-events-none -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-[#004f90]/10 rounded-full blur-3xl"></div>
          <div className="absolute top-20 right-1/4 w-[450px] h-[450px] bg-[#F7931A]/10 rounded-full blur-3xl"></div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 1: HERO SECTION (Clean, Centered, 100vh Full Fold)*/}
        {/* ========================================================= */}
        <section className="relative min-h-[calc(100vh-80px)] flex flex-col justify-center items-center pt-28 sm:pt-36 pb-20 overflow-hidden">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-12 w-full text-center my-auto space-y-8">
            
            {/* Main Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="font-poppins text-4xl sm:text-5xl md:text-6xl lg:text-[68px] font-black leading-[1.08] text-slate-900 tracking-tight"
            >
              Conduct Exams. <br />
              <span className="bg-gradient-to-r from-[#004f90] via-blue-600 to-[#F7931A] bg-clip-text text-transparent">
                Evaluate Smarter.
              </span>
            </motion.h1>
            
            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal"
            >
              A high-integrity online examination platform built for colleges and training institutes to administer secure MCQ assessments with zero-latency grading and tamper-proof proctoring.
            </motion.p>
            
            {/* Centered Dual Action Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2"
            >
              <button 
                onClick={handleStartExam}
                className="w-full sm:w-auto bg-gradient-to-r from-[#004f90] to-blue-700 hover:from-[#003c6e] hover:to-blue-800 text-white px-8 py-4 rounded-xl font-extrabold text-base shadow-lg shadow-[#004f90]/25 transition-all transform hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer flex items-center justify-center space-x-2.5"
              >
                <span>Launch Assessment Portal</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              <Link 
                to="/about"
                className="w-full sm:w-auto border border-slate-200/90 bg-white/90 hover:bg-white text-slate-700 px-7 py-4 rounded-xl font-bold text-base transition-all shadow-xs text-center flex items-center justify-center cursor-pointer hover:border-slate-300"
              >
                <span>Explore Features</span>
              </Link>
            </motion.div>

            {/* Centered Trust Indicators */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="pt-6 flex flex-wrap items-center justify-center gap-y-3 gap-x-8 text-xs sm:text-sm text-slate-500 font-medium"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                <span>Zero-Tolerance Anti-Cheat</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4.5 w-4.5 text-[#F7931A] shrink-0" />
                <span>Instant Score Evaluation</span>
              </div>
              <div className="flex items-center gap-2">
                <Wifi className="h-4.5 w-4.5 text-[#004f90] shrink-0" />
                <span>Offline Resilient Auto-Sync</span>
              </div>
            </motion.div>

          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: FLOATING STATS BAR (Revealed on Scroll)        */}
        {/* ========================================================= */}
        <section className="py-16 md:py-20 relative z-20">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
            <div className="bg-white/95 border border-slate-200/90 rounded-3xl p-7 sm:p-10 shadow-xl shadow-slate-200/40 backdrop-blur-xl grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              
              <div className="space-y-1">
                <div className="font-poppins text-2xl sm:text-3xl lg:text-4xl font-black text-[#004f90]">
                  <AnimatedCounter target={1000} suffix="+" />
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide">Candidate Assessments</div>
              </div>

              <div className="space-y-1 border-l border-slate-100 pl-4 md:pl-0">
                <div className="font-poppins text-2xl sm:text-3xl lg:text-4xl font-black text-[#F7931A]">
                  <AnimatedCounter target={100} suffix="%" />
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide">Instant Auto-Grading</div>
              </div>

              <div className="space-y-1 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0">
                <div className="font-poppins text-2xl sm:text-3xl lg:text-4xl font-black text-emerald-600">
                  <AnimatedCounter target={99.9} decimals={1} suffix="%" />
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide">Anti-Cheat Integrity</div>
              </div>

              <div className="space-y-1 border-t md:border-t-0 border-l border-slate-100 pt-4 md:pt-0 pl-4 md:pl-0">
                <div className="font-poppins text-2xl sm:text-3xl lg:text-4xl font-black text-slate-800">
                  <AnimatedCounter target={50} suffix="+" />
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide">College & Institute Cohorts</div>
              </div>

            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 3: BENTO GRID - ENTERPRISE CAPABILITIES            */}
        {/* ========================================================= */}
        <section className="py-20 sm:py-28 relative" id="features">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
            
            {/* Section Header */}
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <h2 className="font-poppins text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                Engineered for Integrity, Speed & Scale.
              </h2>
              <p className="text-sm sm:text-base text-slate-500 leading-relaxed font-normal">
                Everything educators and corporate trainers need to manage candidate cohorts, conduct secure examinations, and generate deep actionable analytics.
              </p>
            </div>

            {/* Bento Grid Layout (4 Cards) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Card 1 (Large - 2 Columns): Zero-Tolerance Proctoring */}
              <div className="md:col-span-2 bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden flex flex-col justify-between group">
                <div className="space-y-4 z-10 max-w-xl text-left">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-poppins text-xl sm:text-2xl font-black text-slate-900">
                      Zero-Tolerance Proctoring & Integrity Shield
                    </h3>
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed mt-2">
                      Strict fullscreen lockdown, multi-monitor restriction, and real-time tab switch tracking with automated 3-warning enforcement. Exams auto-submit upon security breach with comprehensive audit logs.
                    </p>
                  </div>
                </div>

                {/* Visual Widget inside Card 1 */}
                <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fullscreen Lock</span>
                    <span className="text-xs font-black text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <Lock className="h-3.5 w-3.5 text-blue-600" /> Active Focus
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tab Switch Guard</span>
                    <span className="text-xs font-black text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-500" /> Max 3 Warnings
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Audit Trail</span>
                    <span className="text-xs font-black text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Time-Stamped
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Network Resilient Auto-Save */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group text-left">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-[#004f90] flex items-center justify-center">
                    <Wifi className="h-6 w-6" />
                  </div>
                  <h3 className="font-poppins text-xl font-black text-slate-900">
                    Dropout & Offline Resilience
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Student responses are cached securely in local memory. If college lab WiFi drops, candidate progress is preserved with zero loss, auto-syncing seamlessly on reconnect.
                  </p>
                </div>

                <div className="mt-6 bg-emerald-50 border border-emerald-200/80 p-3 rounded-xl flex items-center space-x-2.5 text-xs text-emerald-800 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Continuous Local Auto-Save Active</span>
                </div>
              </div>

              {/* Card 3: Automated Instant Evaluation */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group text-left">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 text-[#F7931A] flex items-center justify-center">
                    <Zap className="h-6 w-6" />
                  </div>
                  <h3 className="font-poppins text-xl font-black text-slate-900">
                    Instant Auto-Grading Matrix
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Zero manual paper checking. Test scores, pass/fail clearances, subject breakdowns, and percentile rankings generate the exact millisecond a student submits.
                  </p>
                </div>

                <div className="mt-6 bg-slate-50 border border-slate-200/80 p-3 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Evaluation Speed:</span>
                  <span className="font-mono font-black text-[#F7931A]">&lt; 0.05 seconds</span>
                </div>
              </div>

              {/* Card 4 (Large - 2 Columns): Dual Track Architecture */}
              <div className="md:col-span-2 bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group text-left">
                <div className="space-y-4 max-w-xl">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center">
                    <Layers className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-poppins text-xl sm:text-2xl font-black text-slate-900">
                      College & SDLC Institute Dual-Track Control
                    </h3>
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed mt-2">
                      Tailored cohort mapping designed specifically for academic institutions. Assign assessments precisely by Department, Academic Year, and Batch, or manage corporate training tracks with customized passing criteria.
                    </p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
                  <span className="px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                    🎓 College Cohorts (Dept / Batch / Year)
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-[#004f90]">
                    🏢 SDLC Trainee Track
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700">
                    📊 Downloadable CSV Reports
                  </span>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 4: 3-STEP SEAMLESS WORKFLOW                       */}
        {/* ========================================================= */}
        <section className="py-16 sm:py-24 bg-white border-y border-slate-200/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
            
            <div className="text-center max-w-2xl mx-auto space-y-2 mb-14">
              <h2 className="font-poppins text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                How the Platform Works
              </h2>
              <p className="text-sm text-slate-500">
                Frictionless experience for both candidates and assessment administrators.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              
              {/* Step 1 */}
              <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 sm:p-7 space-y-4 text-left relative">
                <span className="font-poppins text-3xl font-black text-[#004f90]/20 absolute top-5 right-6">01</span>
                <div className="h-10 w-10 rounded-xl bg-[#004f90] text-white flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <h4 className="font-poppins text-lg font-black text-slate-800">Clearance & Entry</h4>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  Candidate logs in with authorized Roll Number / ID. System clears security protocols and preloads question papers.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 sm:p-7 space-y-4 text-left relative">
                <span className="font-poppins text-3xl font-black text-[#F7931A]/25 absolute top-5 right-6">02</span>
                <div className="h-10 w-10 rounded-xl bg-[#F7931A] text-white flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <h4 className="font-poppins text-lg font-black text-slate-800">Secure Assessment</h4>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  Fullscreen mode engages with active timer countdown, randomized question sequence, and local auto-save protection.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 sm:p-7 space-y-4 text-left relative">
                <span className="font-poppins text-3xl font-black text-emerald-600/20 absolute top-5 right-6">03</span>
                <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <h4 className="font-poppins text-lg font-black text-slate-800">Instant Evaluation</h4>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  System grades responses against answer keys, logs security records, and presents instant scorecards & administrative rankings.
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 5: CONTACT & QUICK ACCESS CARD                    */}
        {/* ========================================================= */}
        <section className="py-20 sm:py-28 relative" id="contact">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
            
            <div className="bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-12 shadow-xl shadow-slate-200/40 grid grid-cols-1 lg:grid-cols-12 gap-10">
              
              {/* Left Column: Direct Info */}
              <div className="lg:col-span-5 space-y-7 text-left">
                <div className="space-y-2">
                  <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#004f90] text-[11px] font-bold uppercase tracking-wider">
                    <span>Contact Head Office</span>
                  </div>
                  <h3 className="font-poppins text-2xl sm:text-3xl font-black text-slate-900">
                    Have Questions? Let's Connect.
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Have inquiries regarding institutional onboarding, custom assessment batches, or technical support? Our team is here to assist.
                  </p>
                </div>

                <div className="space-y-4 text-sm text-slate-600">
                  <div className="flex items-start space-x-3.5">
                    <div className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-[#004f90] shrink-0 mt-0.5">
                      <MapPin className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <strong className="text-slate-800 block text-xs uppercase tracking-wider">Head Office</strong>
                      <span className="text-slate-500 leading-relaxed text-xs">
                        1st Floor, V.V Towers, Opp LGB Petrol Bunk, Kovai Road, Karur - 639002
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3.5">
                    <div className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-[#004f90] shrink-0">
                      <Phone className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <strong className="text-slate-800 block text-xs uppercase tracking-wider">Direct Line</strong>
                      <a href="tel:+919842662681" className="text-slate-500 hover:text-[#004f90] text-xs font-semibold">
                        +91 98426 62681
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3.5">
                    <div className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-[#004f90] shrink-0">
                      <Mail className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <strong className="text-slate-800 block text-xs uppercase tracking-wider">Email Support</strong>
                      <a href="mailto:info@sdlcskills.com" className="text-slate-500 hover:text-[#004f90] text-xs font-semibold">
                        info@sdlcskills.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Clean Interactive Form */}
              <div className="lg:col-span-7 bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 sm:p-8">
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1 text-left">
                      <label htmlFor="landing-contact-name" className="text-xs font-bold text-slate-700">Full Name</label>
                      <input
                        id="landing-contact-name"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs sm:text-sm focus:ring-2 focus:ring-[#004f90]/20 focus:border-[#004f90] outline-none transition-all placeholder:text-slate-400 font-medium" 
                        placeholder="Enter your name" 
                        type="text"
                      />
                    </div>

                    <div className="space-y-1 text-left">
                      <label htmlFor="landing-contact-email" className="text-xs font-bold text-slate-700">Email Address</label>
                      <input
                        id="landing-contact-email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs sm:text-sm focus:ring-2 focus:ring-[#004f90]/20 focus:border-[#004f90] outline-none transition-all placeholder:text-slate-400 font-medium" 
                        placeholder="e.g. name@college.edu" 
                        type="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-left">
                    <label htmlFor="landing-contact-message" className="text-xs font-bold text-slate-700">Message / Inquiry</label>
                    <textarea
                      id="landing-contact-message"
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs sm:text-sm focus:ring-2 focus:ring-[#004f90]/20 focus:border-[#004f90] outline-none transition-all placeholder:text-slate-400 font-medium" 
                      placeholder="How can we assist your institution or training program?" 
                      rows="3"
                    ></textarea>
                  </div>

                  {/* Solid Orange Background Submit Button */}
                  <button 
                    type="submit"
                    disabled={sendingMessage}
                    className="w-full bg-[#F7931A] hover:bg-[#e08210] active:bg-[#c97208] text-white font-bold py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2 text-sm disabled:opacity-50 shadow-sm"
                  >
                    <Send className="h-4 w-4 text-white" />
                    <span className="text-white">{sendingMessage ? 'Submitting Message...' : 'Send Inquiry'}</span>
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
