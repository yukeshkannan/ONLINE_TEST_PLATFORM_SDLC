import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Sidebar from '../components/shared/Sidebar.jsx';
import Dashboard from '../components/admin/Dashboard.jsx';
import CreateTest from '../components/admin/CreateTest.jsx';
import AddQuestions from '../components/admin/AddQuestions.jsx';
import ViewResults from '../components/admin/ViewResults.jsx';
import StudentList from '../components/admin/StudentList.jsx';
import UserList from '../components/admin/UserList.jsx';
import ProctoringLogs from '../components/admin/ProctoringLogs.jsx';
import CourseManagement from '../components/admin/CourseManagement.jsx';
import api from '../utils/api.js';
import { Clock, Edit3, Trash2, Copy, HelpCircle, GraduationCap, BookOpen, Eye, PlusCircle, AlertCircle, AlertTriangle, RefreshCw, X, ChevronDown, Search, Layers, ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import ClockLoader from '../components/shared/ClockLoader.jsx';

const AdminDashboard = ({ tab }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(tab || 'dashboard');
  const [tests, setTests] = useState([]);
  const [loadingTests, setLoadingTests] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [testsTrackFilter, setTestsTrackFilter] = useState('all'); // 'all' | 'college' | 'institute'
  const [testsSearch, setTestsSearch] = useState('');
  const [testsStatusFilter, setTestsStatusFilter] = useState('all');
  const [testsPage, setTestsPage] = useState(1);
  const testsPerPage = 8;

  // Helper to format short date times cleanly
  const formatDateTimeShort = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return 'N/A';
    return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}`;
  };

  // Helper to compute live test status
  const computeLiveTestStatus = (t) => {
    if (!t) return 'draft';
    if (t.status === 'draft') return 'draft';
    const now = new Date();
    if (t.endTime && now > new Date(t.endTime)) return 'ended';
    return 'active';
  };

  // Helper to identify College vs SDLC tests
  const isCollegeTest = (t) => {
    if (!t) return true;
    if (t.categoryMode === 'college') return true;
    if (t.categoryMode === 'institute') return false;

    if (t.assignedTo && t.assignedTo.length > 0) {
      // 1. If explicitly SDLC department, it is SDLC
      const isSdlcDept = t.assignedTo.some(a => a.department === 'SDLC');
      if (isSdlcDept) return false;

      // 2. If year is a specific Institute Branch Center, it is SDLC
      const isSdlcBranch = t.assignedTo.some(a => 
        ['Karur', 'Coimbatore', 'Namakkal', 'Dindigul', 'Chennai'].includes(a.year)
      );
      if (isSdlcBranch) return false;

      // 3. If department is a College department or 'All Departments', it is College
      const isCollegeDept = t.assignedTo.some(a => 
        ['CSE', 'ECE', 'MECH', 'EEE', 'IT', 'CIVIL', 'AI&DS', 'All Departments'].includes(a.department)
      );
      if (isCollegeDept) return true;

      // 4. If year is a College academic year, it is College
      const isCollegeYear = t.assignedTo.some(a => 
        ['1st Year', '2nd Year', '3rd Year', '4th Year', 'All Years'].includes(a.year)
      );
      if (isCollegeYear) return true;
    }

    return true;
  };

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [testToDelete, setTestToDelete] = useState(null);

  useEffect(() => {
    if (tab) {
      setActiveTab(tab);
    }
  }, [tab]);

  useEffect(() => {
    if (!loading && (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'trainer'))) {
      Promise.resolve(navigate('/admin/login')).catch((err) => console.error('Navigation error:', err));
    }
  }, [isAuthenticated, user, loading, navigate]);

  const fetchTestsList = async () => {
    setLoadingTests(true);
    try {
      const { data } = await api.get('/tests');
      setTests(data);
    } catch (err) {
      toast.error('Unable to update assessment registries.');
    } finally {
      setLoadingTests(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && (user?.role === 'admin' || user?.role === 'trainer')) {
      fetchTestsList().catch((err) => console.error('Failed to load tests list:', err));
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    const tId = searchParams.get('testId');
    const subTab = searchParams.get('subTab');
    const track = searchParams.get('track') || searchParams.get('category') || searchParams.get('type');
    if (track) {
      if (track === 'institute' || track === 'sdlc') {
        setTestsTrackFilter('institute');
      } else if (track === 'college') {
        setTestsTrackFilter('college');
      } else if (track === 'all') {
        setTestsTrackFilter('all');
      }
    }
    if (subTab) setActiveTab(subTab);
    if (tId && !selectedTest && isAuthenticated) {
      api.get(`/tests/${tId}`)
        .then(({ data }) => setSelectedTest(data))
        .catch(() => {});
    }
  }, [searchParams, isAuthenticated]);

  const handleDuplicate = async (testId) => {
    const loader = toast.loading('Duplicating assessment paper...');
    try {
      await api.post(`/tests/${testId}/duplicate`);
      toast.success('Assessment paper duplicated successfully as a draft.', { id: loader });
      await fetchTestsList();
    } catch (err) {
      toast.error('Failed to duplicate assessment paper.', { id: loader });
    }
  };

  const handleDelete = (testId) => {
    const test = tests.find(t => t._id === testId);
    if (test) {
      setTestToDelete(test);
      setShowDeleteConfirm(true);
    }
  };

  const confirmDeleteTest = async () => {
    if (!testToDelete) return;
    const testId = testToDelete._id;
    setShowDeleteConfirm(false);
    
    const loader = toast.loading('Deleting assessment paper...');
    try {
      await api.delete(`/tests/${testId}`);
      toast.success('Assessment paper deleted successfully.', { id: loader });
      await fetchTestsList();
    } catch (err) {
      toast.error('Failed to delete assessment paper.', { id: loader });
    } finally {
      setTestToDelete(null);
    }
  };

  if (loading || !isAuthenticated || (user?.role !== 'admin' && user?.role !== 'trainer')) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <ClockLoader size="lg" color="#004f90" text="Securing faculty credentials..." />
      </div>
    );
  }

  // Header titles mapping
  const getHeaderTitle = () => {
    switch(activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'students': return 'Student Management';
      case 'courses':
      case 'cohorts': return 'Course Catalog & Track Management';
      case 'users': return 'User Account Directory';
      case 'tests': return 'Assessment Manager';
      case 'proctoring': return 'Proctoring Monitor';
      case 'create': return 'Create Assessment';
      case 'edit': return 'Modify Assessment';
      case 'questions': return 'Question Manager';
      case 'results': return 'Submission Analytics';
      default: return 'Faculty Control Center';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-[#f8fafc] flex font-sans overflow-hidden"
    >
      
      {/* Sidebar Column (Full Height) */}
      <aside className="shrink-0 hidden md:block h-screen sticky top-0 z-50">
        <Sidebar />
      </aside>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        
        {/* Dynamic Header Bar matching mockup */}
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 h-16 w-full px-4 sm:px-8 flex items-center justify-between shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              title="Toggle Navigation Menu"
            >
              <Menu className="w-5 h-5 text-[#004f90]" />
            </button>
            <span className="h-4.5 w-1.5 bg-[#004f90] rounded-full hidden sm:inline-block"></span>
            <h1 className="text-sm sm:text-lg font-extrabold text-slate-900 tracking-tight font-poppins">
              {getHeaderTitle()}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {user?.role === 'admin' ? (
              <span className="font-extrabold text-xs sm:text-base tracking-widest text-[#004f90] uppercase font-mono select-none">
                ADMIN
              </span>
            ) : user?.role === 'trainer' ? (
              <span className="font-bold text-xs sm:text-base text-slate-800 tracking-tight select-none">
                <span className="text-[#004f90] font-black">{user?.name || 'Trainer'}</span>{' '}
                <span className="text-slate-500 font-semibold hidden sm:inline">(Trainer)</span>
              </span>
            ) : (
              <span className="font-bold text-xs sm:text-base text-slate-800 select-none">
                {user?.name}
              </span>
            )}
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[4000] md:hidden cursor-pointer"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="fixed top-0 bottom-0 left-0 w-64 bg-white z-[4100] md:hidden shadow-2xl overflow-y-auto flex flex-col justify-between"
              >
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <img src="/logo.png" alt="SDLC Logo" className="h-8 w-auto object-contain" />
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  className="flex-1"
                  onClick={() => setIsMobileMenuOpen(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' || (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' '))) {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                    }
                  }}
                >
                  <Sidebar />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Content Workspace Panel */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-4rem)] bg-[#f8fafc]">
          
          {/* Subview Swappers */}
          {activeTab === 'dashboard' && (
            <Dashboard
              onNavigate={(tab) => {
                if (tab === 'create') {
                  setSelectedTest(null);
                  setActiveTab('create');
                }
              }}
            />
          )}

          {activeTab === 'students' && (
            (user?.role === 'admin' || user?.role === 'trainer') ? (
              <StudentList initialTrack={searchParams.get('track') || searchParams.get('category') || searchParams.get('type')} />
            ) : (
              <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center max-w-2xl mx-auto my-12 space-y-4 shadow-sm">
                <AlertTriangle className="h-14 w-14 text-rose-500 mx-auto" />
                <h3 className="text-xl font-bold text-slate-800 font-poppins">Access Denied</h3>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  You do not have privileges to manage student directories.
                </p>
              </div>
            )
          )}

          {(activeTab === 'courses' || activeTab === 'cohorts') && (
            <CourseManagement initialTrack={searchParams.get('track') || searchParams.get('category') || searchParams.get('type')} />
          )}

          {activeTab === 'users' && (
            user?.role === 'admin' ? (
              <UserList />
            ) : (
              <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center max-w-2xl mx-auto my-12 space-y-4 shadow-sm">
                <AlertTriangle className="h-14 w-14 text-rose-500 mx-auto" />
                <h3 className="text-xl font-bold text-slate-800 font-poppins">Access Denied</h3>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  You do not have administrative privileges to manage faculty roster profiles. This section is restricted to Master Administrators only.
                </p>
              </div>
            )
          )}

          {activeTab === 'proctoring' && (
            <ProctoringLogs />
          )}

          {activeTab === 'tests' && (() => {
            const collegeCount = tests.filter(isCollegeTest).length;
            const instituteCount = tests.filter(t => !isCollegeTest(t)).length;

            const filteredTests = tests.filter(test => {
              if (testsTrackFilter === 'college' && !isCollegeTest(test)) return false;
              if (testsTrackFilter === 'institute' && isCollegeTest(test)) return false;

              const liveStatus = computeLiveTestStatus(test);
              if (testsStatusFilter !== 'all' && liveStatus !== testsStatusFilter) return false;

              if (testsSearch.trim()) {
                const q = testsSearch.toLowerCase();
                const titleMatch = (test.title || '').toLowerCase().includes(q);
                const subjectMatch = (test.subject || '').toLowerCase().includes(q);
                const cohortMatch = (test.assignedTo || []).some(a => 
                  (a.department || '').toLowerCase().includes(q) ||
                  (a.batch || '').toLowerCase().includes(q) ||
                  (a.year || '').toLowerCase().includes(q)
                );
                return titleMatch || subjectMatch || cohortMatch;
              }
              return true;
            });

            const totalTestPages = Math.ceil(filteredTests.length / testsPerPage) || 1;
            const currentPageTests = filteredTests.slice((testsPage - 1) * testsPerPage, testsPage * testsPerPage);

            return (
              <div className="space-y-5 animate-fadeIn font-sans text-left pb-10">
                
                {/* Clean Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-poppins flex items-center gap-2">
                      <span>Manage Assessments</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                      Create, configure, schedule, and evaluate exam papers for College and SDLC candidates.
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      onClick={fetchTestsList}
                      className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 p-2.5 rounded-xl transition cursor-pointer shadow-2xs"
                      title="Refresh Assessments List"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => {
                        setSelectedTest(null);
                        setActiveTab('create');
                      }}
                      className="bg-[#004f90] hover:bg-[#003c6e] text-white font-semibold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-2xs hover:shadow-xs transition active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>Create Test</span>
                    </button>
                  </div>
                </div>

                {/* Quick Telemetry Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Tests</span>
                      <p className="text-2xl font-extrabold text-slate-900 font-poppins mt-0.5">{tests.length}</p>
                    </div>
                    <div className="h-10 w-10 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center border border-slate-100">
                      <Layers className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">College Exams</span>
                      <p className="text-2xl font-extrabold text-[#004f90] font-poppins mt-0.5">{collegeCount}</p>
                    </div>
                    <div className="h-10 w-10 bg-blue-50 text-[#004f90] rounded-xl flex items-center justify-center border border-blue-100">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">SDLC Exams</span>
                      <p className="text-2xl font-extrabold text-[#F7931A] font-poppins mt-0.5">{instituteCount}</p>
                    </div>
                    <div className="h-10 w-10 bg-orange-50 text-[#F7931A] rounded-xl flex items-center justify-center border border-orange-100">
                      <BookOpen className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Track Segmented Pills */}
                  <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 shrink-0 overflow-x-auto">
                    <button
                      onClick={() => { setTestsTrackFilter('all'); setTestsPage(1); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
                        testsTrackFilter === 'all'
                          ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      All ({tests.length})
                    </button>
                    <button
                      onClick={() => { setTestsTrackFilter('college'); setTestsPage(1); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                        testsTrackFilter === 'college'
                          ? 'bg-[#004f90] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>College ({collegeCount})</span>
                    </button>
                    <button
                      onClick={() => { setTestsTrackFilter('institute'); setTestsPage(1); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                        testsTrackFilter === 'institute'
                          ? 'bg-[#F7931A] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>SDLC ({instituteCount})</span>
                    </button>
                  </div>

                  {/* Search and Status filter */}
                  <div className="flex items-center gap-2.5 flex-1 max-w-xl">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={testsSearch}
                        onChange={(e) => { setTestsSearch(e.target.value); setTestsPage(1); }}
                        placeholder="Search assessments by title, subject, cohort..."
                        className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 focus:border-[#004f90] focus:bg-white rounded-xl text-xs font-medium text-slate-800 outline-none transition"
                      />
                      {testsSearch && (
                        <button
                          onClick={() => setTestsSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="relative shrink-0">
                      <select
                        value={testsStatusFilter}
                        onChange={(e) => { setTestsStatusFilter(e.target.value); setTestsPage(1); }}
                        className="bg-slate-50 border border-slate-200 focus:border-[#004f90] rounded-xl h-9 pl-3 pr-8 text-xs font-semibold text-slate-700 outline-none cursor-pointer appearance-none"
                      >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="ended">Ended</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Table Container */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
                  {loadingTests ? (
                    <div className="py-24 text-center flex flex-col items-center justify-center">
                      <ClockLoader size="lg" color="#004f90" text="Loading assessments schedule..." />
                    </div>
                  ) : tests.length === 0 ? (
                    <div className="py-20 text-center text-xs text-slate-400 space-y-3">
                      <AlertCircle className="h-10 w-10 text-slate-300 mx-auto" />
                      <p className="font-bold text-slate-800 text-sm">No assessments found.</p>
                      <p className="text-xs text-slate-400">Click "Create Test" above to build your first examination paper.</p>
                    </div>
                  ) : filteredTests.length === 0 ? (
                    <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                      <Search className="h-8 w-8 text-slate-300 mx-auto" />
                      <p className="font-bold text-slate-700">No assessments match your active filter.</p>
                      <button
                        onClick={() => { setTestsSearch(''); setTestsTrackFilter('all'); setTestsStatusFilter('all'); }}
                        className="text-xs font-semibold text-[#004f90] hover:underline cursor-pointer"
                      >
                        Clear Search & Filters
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                            <th className="py-3 px-4">Assessment Details</th>
                            <th className="py-3 px-4">Target Cohort</th>
                            <th className="py-3 px-4 text-center">Specs</th>
                            <th className="py-3 px-4 text-center">Status</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                          {currentPageTests.map((test) => {
                            const isCollege = isCollegeTest(test);
                            const liveStatus = computeLiveTestStatus(test);

                            return (
                              <tr key={test._id} className="hover:bg-slate-50/60 transition-colors group">
                                
                                {/* Assessment Title, Subject & Time window */}
                                <td className="py-3.5 px-4">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {/* Subject badge */}
                                      <span className="inline-block bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
                                        {test.subject}
                                      </span>

                                      {/* Track Classification badge */}
                                      {isCollege ? (
                                        <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200/80 text-[#004f90] font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
                                          <GraduationCap className="w-3 h-3" />
                                          <span>College</span>
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 bg-orange-50 border border-orange-200/80 text-[#F7931A] font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
                                          <BookOpen className="w-3 h-3" />
                                          <span>SDLC</span>
                                        </span>
                                      )}
                                    </div>

                                    <h4 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-[#004f90] transition">
                                      {test.title}
                                    </h4>

                                    <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                                      <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                                      <span>Window: {formatDateTimeShort(test.startTime)} – {formatDateTimeShort(test.endTime)}</span>
                                    </p>
                                  </div>
                                </td>

                                {/* Target Cohorts */}
                                <td className="py-3.5 px-4">
                                  {test.assignedTo?.length > 0 ? (
                                    <div className="flex flex-wrap gap-1 max-w-[280px]">
                                      {test.assignedTo.slice(0, 3).map((item, idx) => (
                                        <span 
                                          key={idx} 
                                          className="inline-block bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-semibold px-2 py-0.5 rounded-md"
                                        >
                                          {item.department === 'SDLC' 
                                            ? `${item.batch} (${item.year})` 
                                            : `${item.department} (${item.year})`}
                                        </span>
                                      ))}
                                      {test.assignedTo.length > 3 && (
                                        <span className="inline-block bg-slate-100 text-slate-500 text-[10px] font-bold px-1.5 py-0.5 rounded">
                                          +{test.assignedTo.length - 3} more
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-amber-600 text-[11px] font-semibold">Unassigned</span>
                                  )}
                                </td>

                                {/* Specs: Duration & Marks */}
                                <td className="py-3.5 px-4 text-center">
                                  <div className="space-y-0.5">
                                    <span className="font-bold text-slate-800 text-xs">{test.duration} mins</span>
                                    <p className="text-[11px] text-slate-400 font-medium">
                                      {test.totalMarks} pts <span className="text-slate-400">({test.passMark} pass)</span>
                                    </p>
                                  </div>
                                </td>

                                {/* Status Pill */}
                                <td className="py-3.5 px-4 text-center">
                                  {liveStatus === 'active' ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                      <span>Active</span>
                                    </span>
                                  ) : liveStatus === 'draft' ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                      <span>Draft</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                      <span>Ended</span>
                                    </span>
                                  )}
                                </td>

                                {/* Action Buttons */}
                                <td className="py-3.5 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    {/* Questions */}
                                    <button
                                      onClick={() => {
                                        setSelectedTest(test);
                                        setActiveTab('questions');
                                        setSearchParams({ subTab: 'questions', testId: test._id });
                                      }}
                                      title="Manage Questions"
                                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition border border-transparent hover:border-emerald-100 cursor-pointer"
                                    >
                                      <HelpCircle className="h-4 w-4" />
                                    </button>
                                    
                                    {/* Results / Analytics */}
                                    <button
                                      onClick={() => {
                                        setSelectedTest(test);
                                        setActiveTab('results');
                                        setSearchParams({ subTab: 'results', testId: test._id });
                                      }}
                                      title="View Candidate Submissions"
                                      className="p-1.5 text-slate-400 hover:text-[#004f90] hover:bg-blue-50 rounded-lg transition border border-transparent hover:border-blue-100 cursor-pointer"
                                    >
                                      <Eye className="h-4 w-4" />
                                    </button>

                                    {/* Edit */}
                                    <button
                                      onClick={() => {
                                        setSelectedTest(test);
                                        setActiveTab('edit');
                                        setSearchParams({ subTab: 'edit', testId: test._id });
                                      }}
                                      title="Edit Assessment Details"
                                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition border border-transparent hover:border-slate-200 cursor-pointer"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                    </button>

                                    {/* Duplicate */}
                                    <button
                                      onClick={() => handleDuplicate(test._id)}
                                      title="Duplicate Assessment Paper"
                                      className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition border border-transparent hover:border-purple-100 cursor-pointer"
                                    >
                                      <Copy className="h-4 w-4" />
                                    </button>

                                    {/* Delete */}
                                    <button
                                      onClick={() => handleDelete(test._id)}
                                      title="Delete Assessment"
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition border border-transparent hover:border-rose-100 cursor-pointer"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Pagination Footer */}
                  {!loadingTests && filteredTests.length > 0 && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 bg-slate-50/50 text-xs">
                      <span className="text-slate-500 font-medium">
                        Showing <strong className="text-slate-800">{Math.min((testsPage - 1) * testsPerPage + 1, filteredTests.length)}</strong> to <strong className="text-slate-800">{Math.min(testsPage * testsPerPage, filteredTests.length)}</strong> of <strong className="text-slate-800">{filteredTests.length}</strong> assessment papers
                      </span>

                      {totalTestPages > 1 && (
                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                          <button
                            onClick={() => setTestsPage(p => Math.max(1, p - 1))}
                            disabled={testsPage === 1}
                            className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          
                          <span className="px-2 font-bold text-slate-700">
                            Page {testsPage} of {totalTestPages}
                          </span>

                          <button
                            onClick={() => setTestsPage(p => Math.min(totalTestPages, p + 1))}
                            disabled={testsPage === totalTestPages}
                            className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === 'create' && (
            <CreateTest
              testToEdit={null}
              onSave={() => {
                setSearchParams({});
                setActiveTab('tests');
                fetchTestsList().catch((err) => console.error('Failed to refresh tests list:', err));
              }}
              onCancel={() => {
                setSearchParams({});
                setActiveTab('tests');
              }}
            />
          )}

          {activeTab === 'edit' && selectedTest && (
            <CreateTest
              testToEdit={selectedTest}
              onSave={() => {
                setSearchParams({});
                setActiveTab('tests');
                fetchTestsList().catch((err) => console.error('Failed to refresh tests list:', err));
              }}
              onCancel={() => {
                setSearchParams({});
                setActiveTab('tests');
              }}
            />
          )}

          {activeTab === 'questions' && selectedTest && (
            <AddQuestions
              test={selectedTest}
              onFinished={() => {
                setSelectedTest(null);
                setSearchParams({});
                setActiveTab('tests');
                fetchTestsList().catch((err) => console.error('Failed to refresh tests list:', err));
              }}
            />
          )}

          {activeTab === 'results' && selectedTest && (
            <ViewResults
              test={selectedTest}
              onBack={() => {
                setSelectedTest(null);
                setSearchParams({});
                setActiveTab('tests');
                fetchTestsList().catch((err) => console.error('Failed to refresh tests list:', err));
              }}
            />
          )}
          
          {/* Mobile Navigation overlay drawer support if they click Sidebar items */}
          <div className="md:hidden mt-6 bg-white rounded-2xl p-3 border border-slate-100 flex flex-wrap justify-around items-center gap-2 text-xs text-slate-500 font-bold shadow-sm">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`transition-all px-2.5 py-1.5 rounded-lg cursor-pointer ${activeTab === 'dashboard' ? 'text-[#004f90] bg-[#eef2f6]' : ''}`}
            >
              Dashboard
            </button>
            {user?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('students')}
                className={`transition-all px-2.5 py-1.5 rounded-lg cursor-pointer ${activeTab === 'students' ? 'text-[#004f90] bg-[#eef2f6]' : ''}`}
              >
                Students
              </button>
            )}
            <button
              onClick={() => setActiveTab('tests')}
              className={`transition-all px-2.5 py-1.5 rounded-lg cursor-pointer ${activeTab === 'tests' || activeTab === 'create' || activeTab === 'edit' || activeTab === 'questions' || activeTab === 'results' ? 'text-[#004f90] bg-[#eef2f6]' : ''}`}
            >
              Tests
            </button>
            <button
              onClick={() => setActiveTab('proctoring')}
              className={`transition-all px-2.5 py-1.5 rounded-lg cursor-pointer ${activeTab === 'proctoring' ? 'text-[#004f90] bg-[#eef2f6]' : ''}`}
            >
              Proctoring
            </button>
            {user?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('users')}
                className={`transition-all px-2.5 py-1.5 rounded-lg cursor-pointer ${activeTab === 'users' ? 'text-[#004f90] bg-[#eef2f6]' : ''}`}
              >
                Users
              </button>
            )}
          </div>

        </main>
      </div>

      {/* -------------------- CUSTOM CONFIRMATION MODALS -------------------- */}
      <AnimatePresence>
        {showDeleteConfirm && testToDelete && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[6px] z-[2000] cursor-pointer"
            />
            {/* Dialog Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 400 }}
              className="fixed inset-0 m-auto max-w-[420px] h-fit bg-white/95 backdrop-blur-[12px] rounded-3xl p-7 shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-slate-100/80 flex flex-col items-center text-center space-y-5 z-[2100]"
            >
              <div className="h-14 w-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center border border-red-100 shrink-0">
                <AlertTriangle className="h-7 w-7 text-red-500" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-slate-900 font-sans tracking-tight">Delete Assessment?</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed px-2">
                  Are you sure you want to delete the exam paper <span className="font-semibold text-slate-800">"{testToDelete.title}"</span>? This will permanently wipe all associated questions and student submissions.
                </p>
              </div>
              <div className="flex items-center gap-3 w-full pt-1">
                <button
                  onClick={confirmDeleteTest}
                  className="flex-1 bg-red-600 hover:bg-red-750 text-white font-semibold py-3 px-5 rounded-xl text-sm transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Delete Test
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 border border-slate-200 text-slate-650 font-semibold py-3 px-5 rounded-xl text-sm hover:bg-slate-50 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}

      </AnimatePresence>
    </motion.div>
  );
};

export default AdminDashboard;
