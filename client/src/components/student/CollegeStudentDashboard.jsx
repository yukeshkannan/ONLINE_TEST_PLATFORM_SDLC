import React, { useState, useEffect } from 'react';
import api from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  FileText,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import ClockLoader from '../shared/ClockLoader.jsx';

const formatPassLabel = (test) => {
  if (test.passMark !== undefined && Number(test.totalMarks) > 0) {
    return `${test.passMark} / ${test.totalMarks}`;
  }
  return `${test.passingMarks || 40}%`;
};

const CollegeStudentDashboard = ({ onStartTest, onViewResult }) => {
  const { user, isAuthenticated } = useAuth();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available'); // 'available' | 'results'

  const fetchTests = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const { data } = await api.get('/tests');
      setTests(data || []);
    } catch (err) {
      if (err?.response?.status !== 401) {
        toast.error('Unable to retrieve assessments.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchTests().catch((err) => console.error('Failed to load tests:', err));
    }
  }, [isAuthenticated]);

  const now = new Date();

  const activeTests = tests.filter((t) => {
    if (t.attempted) return false;
    if (t.status === 'draft') return false;
    if (t.categoryMode && t.categoryMode !== 'college') return false;
    const isPastEnd = t.endTime && now > new Date(t.endTime);
    if (isPastEnd && t.status !== 'active') return false;
    return true;
  });

  const completedTests = tests.filter((t) => t.attempted);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28">
        <ClockLoader size="md" color="#004f90" text="Loading assessments..." />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 text-left font-sans">
      {/* Header Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[#004f90] bg-[#eff6ff] border border-[#004f90]/20 px-2 py-0.5 rounded-md">
              College
            </span>
            {user?.department && (
              <span className="font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                {user.department}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome, {user?.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>
              Roll No: <strong className="text-slate-800 font-mono font-semibold">{user?.rollNumber || '—'}</strong>
            </span>
            {user?.year && (
              <span>
                Year: <strong className="text-slate-800 font-medium">{user.year}</strong>
              </span>
            )}
            {(user?.courseTrack || (user?.batch && !/^\d{4}-\d{4}$/.test(user.batch))) && (
              <span>
                Track: <strong className="text-slate-800 font-medium">{user.courseTrack || user.batch}</strong>
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={fetchTests}
          className="self-start sm:self-center inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Underline Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('available')}
          className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'available'
              ? 'border-[#004f90] text-slate-900 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Available</span>
          <span
            className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
              activeTab === 'available'
                ? 'bg-[#eff6ff] text-[#004f90] font-semibold'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {activeTests.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('results')}
          className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'results'
              ? 'border-[#004f90] text-slate-900 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Results</span>
          <span
            className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
              activeTab === 'results'
                ? 'bg-[#eff6ff] text-[#004f90] font-semibold'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {completedTests.length}
          </span>
        </button>
      </div>

      {/* Available Tests */}
      {activeTab === 'available' && (
        <div>
          {activeTests.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
              <CheckCircle2 className="w-7 h-7 text-slate-300 mx-auto" />
              <h3 className="text-sm font-semibold text-slate-800">No exams scheduled</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                There are no active assessments assigned to your department right now.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeTests.map((test) => (
                <div
                  key={test._id}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {test.subject || 'General'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Open
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-slate-900 leading-snug">
                        {test.title}
                      </h3>
                      {test.description && (
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                          {test.description}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-[11px] text-slate-400 block">Duration</span>
                        <span className="font-semibold text-slate-800 tabular-nums">{test.duration} min</span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block">Questions</span>
                        <span className="font-semibold text-slate-800 tabular-nums">
                          {test.questionsCount ?? test.totalMarks ?? test.questions?.length ?? 0}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block">Pass mark</span>
                        <span className="font-semibold text-slate-800 tabular-nums">
                          {formatPassLabel(test)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => onStartTest(test)}
                      className="bg-[#004f90] hover:bg-[#003c6e] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Start exam</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Past Results */}
      {activeTab === 'results' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {completedTests.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <FileText className="w-7 h-7 text-slate-300 mx-auto" />
              <h3 className="text-sm font-semibold text-slate-800">No submissions yet</h3>
              <p className="text-xs text-slate-500">Completed assessments will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-3 px-4">Assessment</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Percent</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completedTests.map((t) => {
                    const isResultsReleased = t.showResultsToStudents !== false;
                    const isPassed = t.passed || t.userPercentage >= (t.passingMarks || 50);
                    return (
                      <tr key={t._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{t.title}</p>
                          <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                            {new Date(t.submittedAt || t.updatedAt || Date.now()).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{t.subject || 'General'}</td>
                        <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-800">
                          {isResultsReleased
                            ? `${t.userScore ?? t.score ?? '—'} / ${t.totalMarks || t.questions?.length || '—'}`
                            : '—'}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-800">
                          {isResultsReleased ? `${t.userPercentage ?? t.percentage ?? 0}%` : 'Pending'}
                        </td>
                        <td className="py-3.5 px-4">
                          {isResultsReleased ? (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                                isPassed
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                              }`}
                            >
                              {isPassed ? 'Pass' : 'Fail'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                              Unreleased
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {isResultsReleased ? (
                            <button
                              type="button"
                              onClick={() => onViewResult(t.resultId || t._id)}
                              className="text-[#004f90] hover:bg-[#eff6ff] font-medium px-2.5 py-1.5 rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>View</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-slate-400 text-xs px-2.5 py-1.5">Locked</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CollegeStudentDashboard;
