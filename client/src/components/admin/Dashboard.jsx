import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api.js';
import {
  Download, Clock, Trash2, AlertTriangle, X,
  ChevronDown, Eye, Search, ChevronLeft, ChevronRight, RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import ClockLoader from '../shared/ClockLoader.jsx';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allTestsList, setAllTestsList] = useState([]);
  
  const isTrainer = user?.role === 'trainer';
  const trainerCategory = user?.categoryMode || 'college'; // 'college' | 'institute'

  // Track Filter: 'college' | 'institute'
  const [selectedTrack, setSelectedTrack] = useState(() => {
    if (isTrainer) return trainerCategory;
    return 'college';
  });

  useEffect(() => {
    if (isTrainer) {
      setSelectedTrack(trainerCategory);
    }
  }, [user, isTrainer, trainerCategory]);

  // Export Specific Test Modal states
  const [showExportTestModal, setShowExportTestModal] = useState(false);
  const [exportTestId, setExportTestId] = useState('all');

  // Export Student Directory Modal states
  const [showExportStudentModal, setShowExportStudentModal] = useState(false);
  const [exportStudentCategory, setExportStudentCategory] = useState('all');
  const [exportDept, setExportDept] = useState('all');
  const [exportBranch, setExportBranch] = useState('all');
  const [exportCourseTrack, setExportCourseTrack] = useState('all');
  const [centersList, setCentersList] = useState([]);
  const [sdlcCoursesList, setSdlcCoursesList] = useState([]);
  const [deptList, setDeptList] = useState([]);

  // Delete submission target
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Departments list for filter
  const depts = ['ALL', ...deptList];

  // All Submissions Modal states
  const [showAllRecordsModal, setShowAllRecordsModal] = useState(false);
  const [allSubmissionsList, setAllSubmissionsList] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [recordsSearch, setRecordsSearch] = useState('');
  const [recordsCategoryFilter, setRecordsCategoryFilter] = useState('all');
  const [recordsStatusFilter, setRecordsStatusFilter] = useState('all');
  const [recordsPage, setRecordsPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => {
    fetchDashboardData().catch((err) => console.error('Failed to load dashboard data:', err));
    fetchTestsList().catch((err) => console.error('Failed to load tests list:', err));
    fetchAllSubmissions().catch((err) => console.error('Failed to load submissions:', err));

    api.get('/cohorts/departments').then(({ data }) => {
      if (Array.isArray(data)) {
        setDeptList(data.filter(d => d.isActive !== false).map(d => d.code));
      }
    }).catch(() => {});

    api.get('/cohorts/centers').then(({ data }) => {
      if (Array.isArray(data)) {
        setCentersList(data.filter(c => c.isActive !== false).map(c => c.name));
      }
    }).catch(() => {});

    api.get('/cohorts/batches').then(({ data }) => {
      if (Array.isArray(data)) {
        const instBatches = data.filter(b => b.category !== 'college' && b.isActive !== false).map(b => b.name);
        setSdlcCoursesList(instBatches);
      }
    }).catch(() => {});
  }, []);

  const openExportStudentModal = () => {
    setExportStudentCategory(selectedTrack === 'institute' ? 'institute' : 'college');
    setExportDept('all');
    setExportBranch('all');
    setExportCourseTrack('all');
    setShowExportStudentModal(true);
  };

  const openExportTestModal = () => {
    setExportTestId('all');
    setShowExportTestModal(true);
  };

  const openAllRecordsModal = () => {
    const initialCat = isTrainer ? trainerCategory : (selectedTrack === 'institute' ? 'institute' : 'college');
    setRecordsCategoryFilter(initialCat);
    setRecordsStatusFilter('all');
    setRecordsSearch('');
    setRecordsPage(1);
    setShowAllRecordsModal(true);
    fetchAllSubmissions().catch((err) => console.error('Failed to refresh submissions:', err));
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/reports/dashboard');
      setData(response.data);
    } catch (err) {
      toast.error('Unable to load system statistics.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTestsList = async () => {
    try {
      const { data } = await api.get('/tests');
      setAllTestsList(data || []);
    } catch (err) {}
  };

  const fetchAllSubmissions = async () => {
    setLoadingSubmissions(true);
    try {
      const { data } = await api.get('/reports/submissions');
      setAllSubmissionsList(data || []);
    } catch (err) {
    } finally {
      setLoadingSubmissions(false);
    }
  };

  // Perform specific test export
  const confirmExportSpecificTest = async () => {
    const loader = toast.loading('Compiling test assessment results...');
    try {
      const { data: allSubmissions } = await api.get('/reports/submissions');
      
      if (!allSubmissions || allSubmissions.length === 0) {
        return toast.error('No exam submissions available to export.', { id: loader });
      }

      let filteredSubmissions = allSubmissions;
      if (exportTestId !== 'all') {
        filteredSubmissions = allSubmissions.filter(s => s.testId && s.testId._id === exportTestId);
      }

      if (filteredSubmissions.length === 0) {
        return toast.error('No submissions found for the selected test assessment.', { id: loader });
      }

      const selectedTestObj = allTestsList.find(t => t._id === exportTestId);
      const testTitleName = selectedTestObj ? selectedTestObj.title : 'All_Assessments';

      const headers = ['Candidate Name', 'Roll / Enrollment ID', 'Department / Track', 'Year', 'Assessment Title', 'Subject', 'Score', 'Total Marks', 'Percentage %', 'Result Status', 'Submitted At'];
      const csvRows = [
        headers.join(','),
        ...filteredSubmissions.map(attempt => [
          `"${attempt.studentId?.name || 'N/A'}"`,
          `"${attempt.studentId?.rollNumber || attempt.studentId?.enrollmentId || 'N/A'}"`,
          `"${attempt.studentId?.department || attempt.studentId?.courseTrack || 'N/A'}"`,
          `"${attempt.studentId?.year || 'N/A'}"`,
          `"${attempt.testId?.title || 'Unknown'}"`,
          `"${attempt.testId?.subject || 'N/A'}"`,
          attempt.score,
          attempt.totalMarks,
          `${attempt.percentage || 0}%`,
          attempt.passed ? 'PASSED' : 'FAILED',
          `"${new Date(attempt.submittedAt).toLocaleString()}"`
        ].join(','))
      ];

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      const safeFilename = testTitleName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      a.setAttribute('download', `results_${safeFilename}_${new Date().toISOString().slice(0, 10)}.csv`);
      a.click();
      
      setShowExportTestModal(false);
      toast.success(`Exported ${filteredSubmissions.length} candidate results successfully.`, { id: loader });
    } catch (err) {
      toast.error('Failed to compile test results report.', { id: loader });
    }
  };

  // Export full submissions list
  const exportSubmissionsToCsv = (customList = null) => {
    const listToExport = customList || allSubmissionsList;
    if (listToExport.length === 0) return toast.error('No submission records to export.');

    const headers = ['Candidate Name', 'Category', 'Roll / Enrollment ID', 'Department / Track', 'Year / Branch', 'Assessment Title', 'Subject', 'Score', 'Total Marks', 'Percentage %', 'Result Status', 'Submitted At'];
    const csvRows = [
      headers.join(','),
      ...listToExport.map(attempt => [
        `"${attempt.studentId?.name || 'N/A'}"`,
        `"${attempt.studentId?.studentType === 'institute' ? 'SDLC Institute' : 'College'}"`,
        `"${attempt.studentId?.rollNumber || attempt.studentId?.enrollmentId || 'N/A'}"`,
        `"${attempt.studentId?.department || attempt.studentId?.courseTrack || 'N/A'}"`,
        `"${attempt.studentId?.studentType === 'institute' ? (attempt.studentId?.center || 'Karur') : (attempt.studentId?.year || 'N/A')}"`,
        `"${attempt.testId?.title || 'Unknown'}"`,
        `"${attempt.testId?.subject || 'N/A'}"`,
        attempt.score,
        attempt.totalMarks,
        `${attempt.percentage || 0}%`,
        attempt.passed ? 'PASSED' : 'FAILED',
        `"${new Date(attempt.submittedAt).toLocaleString()}"`
      ].join(','))
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `all_exam_submissions_${new Date().toISOString().slice(0, 10)}.csv`);
    a.click();
    toast.success(`Exported ${listToExport.length} submission records.`);
  };

  // Perform candidate directory export
  const confirmExportStudents = async () => {
    const loader = toast.loading('Generating candidate roster report...');
    try {
      const { data: allStudents } = await api.get('/auth/students');
      if (!allStudents || allStudents.length === 0) {
        toast.error('No candidate records found.', { id: loader });
        return;
      }

      let filteredStudents = allStudents;
      if (exportStudentCategory === 'college') {
        filteredStudents = allStudents.filter(s => s.studentType !== 'institute');
        if (exportDept !== 'all' && exportDept !== 'ALL') {
          filteredStudents = filteredStudents.filter(s => s.department === exportDept || s.courseTrack === exportDept);
        }
      } else if (exportStudentCategory === 'institute') {
        filteredStudents = allStudents.filter(s => s.studentType === 'institute');
        if (exportBranch !== 'all' && exportBranch !== 'ALL') {
          const targetBranch = exportBranch.trim().toLowerCase();
          filteredStudents = filteredStudents.filter(s => {
            const studentCenter = (s.center || 'Karur').trim().toLowerCase();
            return studentCenter === targetBranch || studentCenter.includes(targetBranch) || targetBranch.includes(studentCenter);
          });
        }
        if (exportCourseTrack !== 'all' && exportCourseTrack !== 'ALL') {
          const targetTrack = exportCourseTrack.trim().toLowerCase();
          filteredStudents = filteredStudents.filter(s => {
            const studentTrack = (s.courseTrack || '').trim().toLowerCase();
            return studentTrack === targetTrack || studentTrack.includes(targetTrack) || targetTrack.includes(studentTrack);
          });
        }
      }

      if (filteredStudents.length === 0) {
        return toast.error('No candidates match the selected export filter.', { id: loader });
      }

      const isInst = exportStudentCategory === 'institute';
      const headers = isInst
        ? ['Candidate Name', 'Category', 'SDLC Enrollment ID', 'Course Track', 'District Center / Branch', 'Date of Birth', 'Email Address']
        : ['Candidate Name', 'Category', 'Roll / Enrollment ID', 'Department / Track', 'Batch', 'Year', 'Email Address'];

      const csvRows = [
        headers.join(','),
        ...filteredStudents.map(s => isInst ? [
          `"${s.name}"`,
          `"SDLC Institute"`,
          `"${s.enrollmentId || s.rollNumber || 'N/A'}"`,
          `"${s.courseTrack || 'N/A'}"`,
          `"${s.center || 'Karur'}"`,
          `"${s.dob || 'N/A'}"`,
          `"${s.email}"`
        ].join(',') : [
          `"${s.name}"`,
          `"College"`,
          `"${s.rollNumber || s.enrollmentId || 'N/A'}"`,
          `"${s.department || s.courseTrack || 'N/A'}"`,
          `"${s.batch || 'N/A'}"`,
          `"${s.year || 'N/A'}"`,
          `"${s.email}"`
        ].join(','))
      ];

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      const filenameSuffix = isInst 
        ? (exportBranch !== 'all' ? `SDLC_${exportBranch}` : 'SDLC_All_Branches') 
        : (exportDept !== 'all' ? `College_${exportDept}` : 'College_All_Depts');
      a.setAttribute('download', `candidates_roster_${filenameSuffix}_${new Date().toISOString().slice(0, 10)}.csv`);
      a.click();
      
      setShowExportStudentModal(false);
      toast.success(`Exported ${filteredStudents.length} candidate records successfully.`, { id: loader });
    } catch (err) {
      toast.error('Failed to export candidate roster.', { id: loader });
    }
  };

  const handleDeleteClick = (attempt) => {
    if (!attempt._id) return toast.error('Unable to identify submission record ID.');
    setDeleteTarget({
      id: attempt._id,
      testTitle: attempt.testId?.title || 'Unknown Exam',
      studentName: attempt.studentId?.name || 'Unknown Student',
      rollNumber: attempt.studentId?.rollNumber || attempt.studentId?.enrollmentId || 'N/A'
    });
  };

  const confirmDeleteSubmission = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);

    const loadToastId = toast.loading('Deleting submission record...');
    try {
      await api.delete(`/results/${id}`);
      toast.success('Submission record deleted successfully.', { id: loadToastId });
      await Promise.all([fetchDashboardData(), fetchAllSubmissions()]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete submission record.', { id: loadToastId });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 font-sans">
        <ClockLoader size="lg" color="#004f90" text="Loading platform telemetry..." />
      </div>
    );
  }

  const now = new Date();
  const { recentActivity = [] } = data || {};

  // Helper to compute dynamic test status in real-time
  const computeLiveStatus = (t) => {
    if (!t) return 'draft';
    if (t.status === 'draft') return 'draft';
    if (t.endTime && now > new Date(t.endTime)) return 'ended';
    return 'active';
  };

  // Helper to reliably identify College vs SDLC Institute tests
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

  const collegeTestsList = allTestsList.filter(isCollegeTest);
  const instituteTestsList = allTestsList.filter(t => !isCollegeTest(t));

  // Dynamic metrics computed based on selectedTrack
  const currentMetrics = {
    totalTests: allTestsList.length > 0
      ? (selectedTrack === 'institute' ? instituteTestsList.length : collegeTestsList.length)
      : (selectedTrack === 'institute' 
          ? (data?.instituteStats?.totalTests ?? 0) 
          : (data?.collegeStats?.totalTests ?? 0)),
    totalStudents: selectedTrack === 'institute' 
      ? (data?.instituteStats?.totalStudents ?? 0) 
      : (data?.collegeStats?.totalStudents ?? 0),
    todaysAttempts: selectedTrack === 'institute' 
      ? (data?.instituteStats?.todaysAttempts ?? 0) 
      : (data?.collegeStats?.todaysAttempts ?? 0),
    overallPassRate: selectedTrack === 'institute' 
      ? (data?.instituteStats?.overallPassRate ?? 0) 
      : (data?.collegeStats?.overallPassRate ?? 0),
  };

  // Filter recent activity dynamically from all valid submissions
  const allValidSubmissions = allSubmissionsList.length > 0 ? allSubmissionsList : (data?.recentActivity || []);
  const filteredRecentActivity = allValidSubmissions.filter(attempt => {
    if (selectedTrack === 'college') {
      return attempt.studentId?.studentType !== 'institute';
    } else if (selectedTrack === 'institute') {
      return attempt.studentId?.studentType === 'institute';
    }
    return true;
  }).slice(0, 10);

  // Filter submissions list for current active track count
  const trackSubmissionsList = allSubmissionsList.filter(attempt => {
    if (selectedTrack === 'college') {
      return attempt.studentId?.studentType !== 'institute';
    } else if (selectedTrack === 'institute') {
      return attempt.studentId?.studentType === 'institute';
    }
    return true;
  });

  // Scope active modal category strictly
  const activeCategoryScope = isTrainer 
    ? trainerCategory 
    : (recordsCategoryFilter !== 'all' ? recordsCategoryFilter : selectedTrack);

  // Filter all submissions for the modal
  const filteredAllSubmissions = allSubmissionsList.filter(attempt => {
    const stType = attempt.studentId?.studentType || 'college';
    if (activeCategoryScope === 'college' && stType === 'institute') return false;
    if (activeCategoryScope === 'institute' && stType !== 'institute') return false;

    if (recordsStatusFilter === 'passed' && !attempt.passed) return false;
    if (recordsStatusFilter === 'failed' && attempt.passed) return false;

    if (recordsSearch.trim()) {
      const q = recordsSearch.toLowerCase();
      const name = (attempt.studentId?.name || '').toLowerCase();
      const email = (attempt.studentId?.email || '').toLowerCase();
      const roll = (attempt.studentId?.rollNumber || attempt.studentId?.enrollmentId || '').toLowerCase();
      const testName = (attempt.testId?.title || '').toLowerCase();
      const dept = (attempt.studentId?.department || attempt.studentId?.courseTrack || '').toLowerCase();
      return name.includes(q) || email.includes(q) || roll.includes(q) || testName.includes(q) || dept.includes(q);
    }
    return true;
  });

  const totalRecordPages = Math.ceil(filteredAllSubmissions.length / recordsPerPage) || 1;
  const paginatedRecords = filteredAllSubmissions.slice(
    (recordsPage - 1) * recordsPerPage,
    recordsPage * recordsPerPage
  );

  // Build real 14-day submissions & score distribution series for the active track
  const last14DaysData = (() => {
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const counts = new Map();

    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      counts.set(key, 0);
      days.push({
        key,
        label: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        count: 0
      });
    }

    trackSubmissionsList.forEach((s) => {
      if (!s.submittedAt) return;
      const d = new Date(s.submittedAt);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (counts.has(key)) {
        counts.set(key, counts.get(key) + 1);
      }
    });

    return days.map((item) => ({ ...item, count: counts.get(item.key) || 0 }));
  })();

  const scoreDistributionData = (() => {
    const buckets = [
      { range: '0–39%', count: 0, fill: '#dc2626' },
      { range: '40–59%', count: 0, fill: '#d97706' },
      { range: '60–79%', count: 0, fill: '#3b82f6' },
      { range: '80–100%', count: 0, fill: '#059669' }
    ];
    trackSubmissionsList.forEach((s) => {
      const pct = Number(s.percentage ?? 0);
      if (pct < 40) buckets[0].count += 1;
      else if (pct < 60) buckets[1].count += 1;
      else if (pct < 80) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    return buckets;
  })();

  return (
    <div className="space-y-5 font-sans text-left pb-8">

      {/* Header & Track Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {selectedTrack === 'institute'
              ? 'SDLC Institute centers and skill tracks.'
              : 'College engineering departments and academic batches.'}
          </p>
        </div>

        {!isTrainer && (
          <div className="inline-flex bg-slate-100 border border-slate-200 p-0.5 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setSelectedTrack('college')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                selectedTrack === 'college'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              College
            </button>
            <button
              type="button"
              onClick={() => setSelectedTrack('institute')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                selectedTrack === 'institute'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              SDLC Institute
            </button>
          </div>
        )}
      </div>

      {/* Single Divided KPI Strip */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => navigate(selectedTrack === 'institute' ? '/admin/tests?track=institute' : '/admin/tests?track=college')}
          className="px-5 py-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
        >
          <span className="text-xs text-slate-500 block">Assessments</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">{currentMetrics.totalTests}</span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            {selectedTrack === 'institute' ? 'SDLC tracks' : 'College exams'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate(selectedTrack === 'institute' ? '/admin/students?track=institute' : '/admin/students?track=college')}
          className="px-5 py-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
        >
          <span className="text-xs text-slate-500 block">Candidates</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">{currentMetrics.totalStudents}</span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Enrolled roster</span>
        </button>

        <div className="px-5 py-4">
          <span className="text-xs text-slate-500 block">Today’s attempts</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">{currentMetrics.todaysAttempts}</span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Submitted today</span>
        </div>

        <div className="px-5 py-4">
          <span className="text-xs text-slate-500 block">Pass rate</span>
          <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">{currentMetrics.overallPassRate}%</span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Overall qualified</span>
        </div>
      </div>

      {/* Minimal Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Submissions (last 14 days)</h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {trackSubmissionsList.length} total recorded in this track
              </p>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last14DaysData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                  interval={1}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="count" name="Submissions" fill="#004f90" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Score distribution</h2>
            <p className="text-xs text-slate-500 mt-0.5">Breakdown by percentage band</p>
          </div>

          {trackSubmissionsList.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-400">
              No submissions yet for this track.
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreDistributionData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="range"
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="count" name="Attempts" radius={[4, 4, 0, 0]} maxBarSize={32}>
                    {scoreDistributionData.map((entry) => (
                      <Cell key={entry.range} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Exports Strip (Calm Outline Secondary Actions) */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Exports</h2>
          <p className="text-xs text-slate-500 mt-0.5">Download CSV reports for assessment marks or filtered candidate rosters.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openExportTestModal}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Test marks</span>
          </button>

          <button
            type="button"
            onClick={openExportStudentModal}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Candidate roster</span>
          </button>
        </div>
      </div>

      {/* Recent Submissions Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Recent submissions</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Showing latest {filteredRecentActivity.length} of {trackSubmissionsList.length} records
            </p>
          </div>

          <button
            type="button"
            onClick={openAllRecordsModal}
            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>View all ({trackSubmissionsList.length})</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Track</th>
                <th className="py-3 px-4">Assessment</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecentActivity.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400 text-xs">
                    No submissions logged yet for this track.
                  </td>
                </tr>
              ) : (
                filteredRecentActivity.map((attempt) => {
                  const isInst = attempt.studentId?.studentType === 'institute';
                  const groupLabel = isInst
                    ? attempt.studentId?.center || '—'
                    : attempt.studentId?.department || '—';

                  return (
                    <tr key={attempt._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{attempt.studentId?.name || 'Unknown'}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                          {attempt.studentId?.rollNumber || attempt.studentId?.enrollmentId || attempt.studentId?.email || '—'}
                        </p>
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {isInst ? 'SDLC' : 'College'} · {groupLabel}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-medium text-slate-700">
                        {attempt.testId?.title || '—'}
                      </td>

                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900">
                        {attempt.score} / {attempt.totalMarks}{' '}
                        <span className="text-slate-400 font-sans font-normal text-[11px]">({attempt.percentage}%)</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className={`inline-block font-medium px-2 py-0.5 rounded-md text-[11px] border ${
                          attempt.passed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {attempt.passed ? 'Pass' : 'Fail'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(attempt)}
                          className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors cursor-pointer"
                          title="Delete submission"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Specific Test Modal */}
      <AnimatePresence>
        {showExportTestModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExportTestModal(false)}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-[2000] cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="fixed inset-0 m-auto max-w-md h-fit bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4 z-[2100] text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-base font-bold text-slate-900 font-poppins flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#004f90]" />
                  <span>Export Test Results</span>
                </h4>
                <button 
                  onClick={() => setShowExportTestModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-500 font-medium leading-relaxed">
                  Select whether to export results for all test assessments combined or a specific test exam.
                </p>

                <div className="space-y-1.5">
                  <label htmlFor="export-test-select" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Select Test Assessment *
                  </label>
                  <div className="relative flex items-center">
                    <select
                      id="export-test-select"
                      value={exportTestId}
                      onChange={(e) => setExportTestId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#004f90] rounded-xl h-10 pl-3.5 pr-10 text-xs font-semibold text-slate-800 outline-none cursor-pointer appearance-none"
                    >
                      <option value="all">
                        {selectedTrack === 'institute' 
                          ? 'All SDLC Assessments (Combined)' 
                          : 'All College Assessments (Combined)'}
                      </option>
                      {(selectedTrack === 'institute' ? instituteTestsList : collegeTestsList).map(t => (
                        <option key={t._id} value={t._id}>
                          {t.title} ({t.subject})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setShowExportTestModal(false)}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg px-4 py-2 font-semibold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmExportSpecificTest}
                  className="bg-[#004f90] hover:bg-[#003c6e] text-white rounded-lg px-5 py-2 font-semibold text-xs transition cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Report</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Export Student Directory Modal */}
      <AnimatePresence>
        {showExportStudentModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExportStudentModal(false)}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-[2000] cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="fixed inset-0 m-auto max-w-md h-fit bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4 z-[2100] text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-base font-bold text-slate-900 font-poppins flex items-center gap-2">
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>
                    {selectedTrack === 'institute' ? 'Export SDLC Candidates Directory' : 'Export College Students Directory'}
                  </span>
                </h4>
                <button 
                  onClick={() => setShowExportStudentModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-500 font-medium leading-relaxed">
                  {selectedTrack === 'institute' 
                    ? 'Download candidate roster filtered by District Branch Center and Course Track.' 
                    : 'Download candidate roster filtered by College Department.'}
                </p>

                {/* College Department Filter */}
                {selectedTrack === 'college' && (
                  <div className="space-y-1.5">
                    <label htmlFor="export-dept-filter" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Department Filter *
                    </label>
                    <div className="relative flex items-center">
                      <select
                        id="export-dept-filter"
                        value={exportDept}
                        onChange={(e) => setExportDept(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl h-10 pl-3.5 pr-10 text-xs font-semibold text-slate-800 outline-none cursor-pointer appearance-none"
                      >
                        {depts.map(d => (
                          <option key={d} value={d}>{d === 'ALL' ? 'All College Departments' : d}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* SDLC Institute Branch & Course Track Filters */}
                {selectedTrack === 'institute' && (
                  <>
                    <div className="space-y-1.5">
                      <label htmlFor="export-branch-filter" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        District Branch / Center Filter *
                      </label>
                      <div className="relative flex items-center">
                        <select
                          id="export-branch-filter"
                          value={exportBranch}
                          onChange={(e) => setExportBranch(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl h-10 pl-3.5 pr-10 text-xs font-semibold text-slate-800 outline-none cursor-pointer appearance-none"
                        >
                          <option value="all">All District Branches (All Centers)</option>
                          {centersList.map(c => (
                            <option key={c} value={c}>{c} Branch</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="export-course-track-filter" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Course Track Filter
                      </label>
                      <div className="relative flex items-center">
                        <select
                          id="export-course-track-filter"
                          value={exportCourseTrack}
                          onChange={(e) => setExportCourseTrack(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl h-10 pl-3.5 pr-10 text-xs font-semibold text-slate-800 outline-none cursor-pointer appearance-none"
                        >
                          <option value="all">All SDLC Course Tracks</option>
                          {sdlcCoursesList.map(course => (
                            <option key={course} value={course}>{course}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setShowExportStudentModal(false)}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg px-4 py-2 font-semibold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmExportStudents}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-5 py-2 font-semibold text-xs transition cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Candidates</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Submission Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteTarget(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[4000] cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="fixed inset-0 m-auto max-w-sm h-fit bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 flex flex-col items-center text-center space-y-4 z-[4100]"
            >
              <div className="h-12 w-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center border border-rose-100 shrink-0">
                <AlertTriangle className="h-6 w-6 text-rose-600" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-slate-900 font-poppins">Delete Submission Log?</h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Delete exam submission for <span className="font-bold text-slate-800">{deleteTarget.studentName}</span> in <span className="font-bold text-slate-800">{deleteTarget.testTitle}</span>?
                </p>
              </div>
              <div className="flex items-center gap-2.5 w-full pt-2">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg py-2 font-semibold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteSubmission}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg py-2 font-semibold text-xs transition cursor-pointer shadow-2xs"
                >
                  Delete Record
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* All Examination Submission Records Log Modal */}
      <AnimatePresence>
        {showAllRecordsModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAllRecordsModal(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[3000] cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="fixed inset-4 sm:inset-8 md:inset-12 m-auto max-w-5xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 z-[3100] flex flex-col text-left overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
                <div className="space-y-0.5">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-poppins flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#004f90]" />
                    <span>
                      {activeCategoryScope === 'institute'
                        ? 'SDLC Examination Submission Records'
                        : 'College Examination Submission Records'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {activeCategoryScope === 'institute'
                      ? `Comprehensive log of SDLC candidate test completions and evaluations (${filteredAllSubmissions.length} total records).`
                      : `Comprehensive log of College student test completions and evaluations (${filteredAllSubmissions.length} total records).`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportSubmissionsToCsv(filteredAllSubmissions)}
                    disabled={filteredAllSubmissions.length === 0}
                    className="bg-[#004f90] hover:bg-[#003c6e] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-2xs transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CSV ({filteredAllSubmissions.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAllRecordsModal(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Filters Bar */}
              <div className="p-4 border-b border-slate-100 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search candidate name, email, roll number, test title, department..."
                    value={recordsSearch}
                    onChange={(e) => { setRecordsSearch(e.target.value); setRecordsPage(1); }}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#004f90] rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative flex items-center">
                    <select
                      value={recordsCategoryFilter}
                      onChange={(e) => { setRecordsCategoryFilter(e.target.value); setRecordsPage(1); }}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl pl-3 pr-8 h-9 focus:outline-none focus:border-[#004f90] cursor-pointer appearance-none"
                    >
                      {isTrainer ? (
                        <option value={trainerCategory}>
                          {trainerCategory === 'institute' ? 'SDLC Institute Only' : 'College Students Only'}
                        </option>
                      ) : selectedTrack === 'college' ? (
                        <option value="college">College Students Only</option>
                      ) : selectedTrack === 'institute' ? (
                        <option value="institute">SDLC Institute Only</option>
                      ) : (
                        <>
                          <option value="all">All Categories</option>
                          <option value="college">College Students</option>
                          <option value="institute">SDLC Institute</option>
                        </>
                      )}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
                  </div>

                  <div className="relative flex items-center">
                    <select
                      value={recordsStatusFilter}
                      onChange={(e) => { setRecordsStatusFilter(e.target.value); setRecordsPage(1); }}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl pl-3 pr-8 h-9 focus:outline-none focus:border-[#004f90] cursor-pointer appearance-none"
                    >
                      <option value="all">All Statuses</option>
                      <option value="passed">Passed Only</option>
                      <option value="failed">Failed Only</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
                  </div>

                  <button
                    type="button"
                    onClick={fetchAllSubmissions}
                    title="Refresh submission records"
                    className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition cursor-pointer border border-slate-200"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingSubmissions ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Table Container */}
              <div className="flex-1 overflow-y-auto overflow-x-auto min-h-[300px]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 z-10">
                    <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase font-bold tracking-wider">
                      <th className="py-3 px-3 text-center w-12">S.NO</th>
                      <th className="py-3 px-4">Candidate Details</th>
                      <th className="py-3 px-4">Category & Department</th>
                      <th className="py-3 px-4">Test Title & Subject</th>
                      <th className="py-3 px-4">Score / Marks</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Submitted At</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAllSubmissions.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="py-16 text-center text-slate-400 font-semibold text-xs">
                          {loadingSubmissions ? 'Fetching submissions list...' : 'No matching submission records found.'}
                        </td>
                      </tr>
                    ) : (
                      paginatedRecords.map((attempt, index) => {
                        const serialNo = (recordsPage - 1) * recordsPerPage + index + 1;
                        const isInst = attempt.studentId?.studentType === 'institute';
                        return (
                          <tr key={attempt._id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3 px-3 text-center font-mono text-slate-400 font-semibold text-xs">
                              {String(serialNo).padStart(2, '0')}
                            </td>

                            <td className="py-3 px-4 text-left">
                              <div className="space-y-0.5">
                                <p className="font-semibold text-slate-900 text-xs">
                                  {attempt.studentId?.name || 'Unknown Candidate'}
                                </p>
                                <p className="text-[11px] text-slate-400 font-mono">
                                  {attempt.studentId?.rollNumber || attempt.studentId?.enrollmentId || attempt.studentId?.email || 'N/A'}
                                </p>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-left">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200`}>
                                {isInst
                                  ? `SDLC · ${attempt.studentId?.center || '—'} (${attempt.studentId?.courseTrack || '—'})`
                                  : `College · ${attempt.studentId?.department || '—'} (${attempt.studentId?.batch || attempt.studentId?.year || '—'})`
                                }
                              </span>
                            </td>

                            <td className="py-3 px-4 text-left">
                              <div className="space-y-0.5">
                                <p className="font-semibold text-slate-800 text-xs">
                                  {attempt.testId?.title || 'Assessment Exam'}
                                </p>
                                <p className="text-[10px] text-slate-400 font-medium">
                                  {attempt.testId?.subject || 'General'}
                                </p>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-left font-mono font-bold text-slate-800">
                              {attempt.score} / {attempt.totalMarks} 
                              <span className="text-slate-400 text-[10px] ml-1 font-sans">
                                ({attempt.percentage}%)
                              </span>
                            </td>

                            <td className="py-3 px-4 text-left">
                              <span className={`inline-block font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${
                                attempt.passed
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}>
                                {attempt.passed ? 'PASSED' : 'FAILED'}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-left text-slate-500 text-[11px] font-medium whitespace-nowrap">
                              {new Date(attempt.submittedAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>

                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => handleDeleteClick(attempt)}
                                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 p-1.5 rounded-md transition cursor-pointer"
                                title="Delete submission record"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              {totalRecordPages > 1 && (
                <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500 shrink-0">
                  <span>Page {recordsPage} of {totalRecordPages}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRecordsPage(p => Math.max(1, p - 1))}
                      disabled={recordsPage === 1}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecordsPage(p => Math.min(totalRecordPages, p + 1))}
                      disabled={recordsPage === totalRecordPages}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Dashboard;
