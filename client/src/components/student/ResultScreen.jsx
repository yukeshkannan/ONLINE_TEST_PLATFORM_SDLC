import React, { useState, useEffect } from 'react';
import api, { getAccessToken } from '../../utils/api.js';
import { Clock, CheckCircle, XCircle, AlertCircle, ArrowLeft, Printer } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import ClockLoader from '../shared/ClockLoader.jsx';

const ResultScreen = ({ resultId, onBack }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'correct' | 'wrong' | 'skipped'

  useEffect(() => {
    if (!resultId || !getAccessToken()) {
      setLoading(false);
      return;
    }

    const fetchResultDetails = async () => {
      try {
        const { data } = await api.get(`/results/${resultId}`);
        setResult(data);
      } catch (err) {
        toast.error('Unable to load performance scorecard details.');
      } finally {
        setLoading(false);
      }
    };
    fetchResultDetails().catch((err) => console.error('Failed to load result details:', err));
  }, [resultId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <ClockLoader size="lg" color="#004f90" text="Analyzing scorecard metrics..." />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center py-20 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-600 mx-auto" />
        <p className="text-slate-900 font-semibold">Failed to load scorecard.</p>
        <button onClick={onBack} className="text-[#004f90] underline text-xs font-semibold cursor-pointer">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const { testId, score, totalMarks, percentage, passed, timeTaken, answers, studentId } = result;

  const correctCount = answers.filter((a) => a.isCorrect && a.selectedOption !== '').length;
  const wrongCount = answers.filter((a) => !a.isCorrect && a.selectedOption !== '').length;
  const skippedCount = answers.filter((a) => a.selectedOption === '').length;

  const durationMins = Math.floor(timeTaken / 60);
  const durationSecs = timeTaken % 60;

  const radius = 70;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const showResults = testId?.showResultsToStudents !== false;

  const filteredReviewAnswers = answers
    .map((ans, idx) => ({ ans, idx }))
    .filter(({ ans }) => {
      if (!ans.questionId) return false;
      const isSkipped = ans.selectedOption === '';
      if (reviewFilter === 'correct') return !isSkipped && ans.isCorrect;
      if (reviewFilter === 'wrong') return !isSkipped && !ans.isCorrect;
      if (reviewFilter === 'skipped') return isSkipped;
      return true;
    });

  return (
    <div className="space-y-6 py-6 px-4 sm:px-6 max-w-4xl mx-auto print:py-2 print:px-0">

      {/* Top Actions Bar */}
      <div className="flex items-center justify-between gap-3 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center space-x-1.5 text-slate-600 hover:text-[#004f90] text-xs font-semibold transition-colors group cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to dashboard</span>
        </button>

        {showResults && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            <span>Print report</span>
          </button>
        )}
      </div>

      {showResults ? (
        <>
          {/* Main Score Overview Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-xs relative overflow-hidden flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <div className={`absolute top-0 left-0 right-0 h-[3px] ${passed ? 'bg-emerald-600' : 'bg-red-600'}`}></div>

            {/* SVG Circular Progress Gauge */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="w-40 h-40 transform -rotate-90">
                {/* Background Track */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  className="stroke-slate-200 fill-transparent"
                  strokeWidth={strokeWidth}
                />
                {/* Colored Progress Ring */}
                <motion.circle
                  cx="80"
                  cy="80"
                  r={radius}
                  className={`fill-transparent ${passed ? 'stroke-emerald-600' : 'stroke-red-600'}`}
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: strokeDashoffset }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  strokeLinecap="round"
                />
              </svg>
              {/* Inner Percentage value */}
              <div className="absolute text-center">
                <span className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">{percentage}%</span>
                <span className="text-[10px] font-medium text-slate-500 block mt-0.5">Score</span>
              </div>
            </div>

            {/* Text Stats and Badge */}
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3 justify-center md:justify-start">
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">{testId?.title || 'Assessment Result'}</h2>

                <motion.span
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                    passed
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  {passed ? 'Passed' : 'Failed'}
                </motion.span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed max-w-[600px] w-full mx-auto md:mx-0">
                Performance summary for <span className="text-slate-900 font-semibold">{studentId?.name || 'Student'}</span>{studentId?.rollNumber ? ` (${studentId.rollNumber})` : ''}. Question-by-question review is listed below.
              </p>

              {/* Quick Metrics Columns */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block font-medium">Marks secured</span>
                  <span className="text-base font-semibold text-slate-900 tabular-nums mt-1 block">{score} / {totalMarks}</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block font-medium">Accuracy</span>
                  <span className="text-base font-semibold text-slate-900 tabular-nums mt-1 block">
                    {totalMarks > 0 ? `${((score / totalMarks) * 100).toFixed(0)}%` : 'N/A'}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block font-medium">Time spent</span>
                  <span className="text-base font-semibold text-slate-900 tabular-nums mt-1 flex items-center justify-center md:justify-start space-x-1.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>{durationMins > 0 ? `${durationMins}m ${durationSecs}s` : `${durationSecs}s`}</span>
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block font-medium">Pass mark</span>
                  <span className="text-base font-semibold text-[#004f90] tabular-nums mt-1 block">{testId?.passMark || 0} Marks</span>
                </div>
              </div>
            </div>
          </div>

          {/* Numerical Breakdown Counters */}
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <div className="bg-white border border-slate-200 p-4 rounded-xl text-center">
              <CheckCircle className="h-5 w-5 text-emerald-600 mx-auto mb-1.5" />
              <span className="text-xs text-slate-500 block font-medium">Correct</span>
              <span className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5 block">{correctCount}</span>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-xl text-center">
              <XCircle className="h-5 w-5 text-red-600 mx-auto mb-1.5" />
              <span className="text-xs text-slate-500 block font-medium">Wrong</span>
              <span className="text-xl font-bold text-red-700 tabular-nums mt-0.5 block">{wrongCount}</span>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-xl text-center">
              <AlertCircle className="h-5 w-5 text-amber-600 mx-auto mb-1.5" />
              <span className="text-xs text-slate-500 block font-medium">Skipped</span>
              <span className="text-xl font-bold text-slate-700 tabular-nums mt-0.5 block">{skippedCount}</span>
            </div>
          </div>

          {/* Question paper review section */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900 pl-2.5 border-l-2 border-[#004f90]">
                Question review
              </h3>

              <div className="inline-flex items-center bg-slate-100 border border-slate-200 p-0.5 rounded-lg self-start sm:self-auto print:hidden">
                {[
                  { id: 'all', label: 'All', count: answers.filter((a) => a.questionId).length },
                  { id: 'correct', label: 'Correct', count: correctCount },
                  { id: 'wrong', label: 'Wrong', count: wrongCount },
                  { id: 'skipped', label: 'Skipped', count: skippedCount }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReviewFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                      reviewFilter === tab.id
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>
            </div>

            {filteredReviewAnswers.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
                No questions in this filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReviewAnswers.map(({ ans, idx }) => {
                  const q = ans.questionId;
                  if (!q) return null;

                  const isSkipped = ans.selectedOption === '';
                  const isCorrect = ans.isCorrect;

                  return (
                    <div
                      key={ans._id || idx}
                      className={`bg-white border rounded-xl p-5 space-y-4 relative overflow-hidden break-inside-avoid ${
                        isSkipped
                          ? 'border-slate-200'
                          : isCorrect
                          ? 'border-emerald-200'
                          : 'border-red-200'
                      }`}
                    >
                      <div className={`absolute top-0 bottom-0 left-0 w-[3px] ${
                        isSkipped ? 'bg-slate-300' : isCorrect ? 'bg-emerald-600' : 'bg-red-600'
                      }`}></div>

                      <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2.5">
                        <span className="font-semibold text-slate-600 tabular-nums">Question {idx + 1}</span>
                        <span className={`font-semibold tabular-nums ${isCorrect ? 'text-emerald-700' : 'text-red-600'}`}>
                          {isCorrect ? `+${q.marks || 1} Marks` : '0 Marks'}
                        </span>
                      </div>

                      <p className="text-sm md:text-base font-medium text-slate-900 leading-relaxed">{q.questionText}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                        {q.options.map((opt) => {
                          const isStudentPick = ans.selectedOption === opt.label;
                          const isRightKey = q.correctAnswer === opt.label;

                          let choiceStyle = 'bg-slate-50 border-slate-200 text-slate-700';
                          if (isRightKey) {
                            choiceStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium';
                          } else if (isStudentPick && !isCorrect) {
                            choiceStyle = 'bg-red-50 border-red-300 text-red-900 font-medium';
                          }

                          return (
                            <div
                              key={opt.label}
                              className={`flex items-center space-x-3 p-3 rounded-lg border text-xs leading-normal ${choiceStyle}`}
                            >
                              <span className={`w-6 h-6 rounded flex items-center justify-center text-[11px] font-semibold font-mono shrink-0 ${
                                isRightKey
                                  ? 'bg-emerald-600 text-white'
                                  : isStudentPick && !isCorrect
                                  ? 'bg-red-600 text-white'
                                  : 'bg-white text-slate-600 border border-slate-200'
                              }`}>
                                {opt.label}
                              </span>
                              <span>{opt.text}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 pt-1">
                        <span>
                          Your answer:{' '}
                          {isSkipped ? (
                            <span className="text-amber-700 font-semibold">Skipped</span>
                          ) : (
                            <span className={isCorrect ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                              Option {ans.selectedOption}
                            </span>
                          )}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span>
                          Correct answer: <span className="text-emerald-700 font-semibold">Option {q.correctAnswer}</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="bg-white border border-slate-100 rounded-3xl p-10 text-center max-w-2xl mx-auto space-y-8 shadow-2xl relative overflow-hidden my-6">
          <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-emerald-500 to-teal-400"></div>
          
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-100 shadow-inner">
              <CheckCircle className="h-9 w-9" />
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">Assessment Submitted Successfully!</h2>
            <p className="text-sm text-slate-600 font-medium leading-relaxed px-4">
              Thank you, <span className="text-slate-800 font-black">{studentId?.name || 'Student'}</span>! Your attempt for <span className="font-extrabold text-slate-800">"{testId?.title}"</span> has been securely recorded.
            </p>
             <p className="text-xs text-slate-500 leading-relaxed max-w-[600px] w-full mx-auto px-2">
              The grades, marks scorecard, and correct answers analysis for this assessment will be released by your faculty or administrator at a later date. Please check your dashboard attempt history for updates.
            </p>
          </div>
          
          <div className="pt-6 border-t border-slate-100 max-w-md mx-auto flex flex-col gap-3 w-full text-left">
            <div className="flex items-center justify-between bg-slate-50 px-5 py-4 rounded-xl border border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Duration Spent</span>
              <span className="text-sm font-extrabold text-slate-800 font-mono">
                {durationMins > 0 ? `${durationMins}m ${durationSecs}s` : `${durationSecs}s`}
              </span>
            </div>
            
            <div className="flex items-center justify-between bg-emerald-50/40 px-5 py-4 rounded-xl border border-emerald-100/40">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Submission Status</span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wide">
                Submitted
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultScreen;
