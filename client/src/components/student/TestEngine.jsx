import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTimer } from '../../hooks/useTimer.js';
import { useTest } from '../../hooks/useTest.js';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../utils/api.js';
import QuestionCard from '../shared/QuestionCard.jsx';
import Timer from '../shared/Timer.jsx';
import { ShieldAlert, AlertTriangle, ChevronLeft, ChevronRight, Bookmark, CheckCircle2, Maximize, Lock, LayoutGrid, Wifi, WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import ClockLoader from '../shared/ClockLoader.jsx';

const TestEngine = ({ test, onFinish }) => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const submitLock = useRef(false);
  const hasStartedExam = useRef(false);
  const isAttemptingPageExit = useRef(false);

  // Network State
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Internet connection active.', { id: 'network-status', duration: 3000 });
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error('Internet connection lost. Local backup active.', { id: 'network-status', duration: 4000 });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const { data } = await api.get(`/tests/${test._id}/questions`);
        
        let shuffled = [...data];
        const savedOrderKey = `assessment_order_${test._id}`;
        const savedOrder = localStorage.getItem(savedOrderKey);
        
        if (savedOrder) {
          try {
            const orderIds = JSON.parse(savedOrder);
            // Re-order data based on saved orderIds array
            const ordered = [];
            orderIds.forEach(id => {
              const q = data.find(item => item._id === id);
              if (q) ordered.push(q);
            });
            // Append any new questions that might have been added
            data.forEach(item => {
              if (!orderIds.includes(item._id)) {
                ordered.push(item);
              }
            });
            shuffled = ordered;
          } catch (e) {
            console.error('Error restoring question order', e);
          }
        } else {
          // Shuffle questions to prevent candidate collusion (randomized sequence per student)
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          // Save shuffled order of question IDs
          try {
            localStorage.setItem(savedOrderKey, JSON.stringify(shuffled.map(q => q._id)));
          } catch (e) {
            console.error('Error saving question order', e);
          }
        }
        
        setQuestions(shuffled);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to download assessment questions. Please contact administrator.');
        onFinish();
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions().catch((err) => console.error('Failed to fetch exam questions:', err));
  }, [test]);

  const {
    currentIdx,
    answers,
    flagged,
    selectOption,
    toggleFlag,
    nextQuestion,
    prevQuestion,
    navigateTo,
    getSubmissionPayload,
    timeTaken
  } = useTest(questions, test._id);

  const [fullscreenWarningCountdown, setFullscreenWarningCountdown] = useState(null);
  const fullscreenWarningTimer = useRef(null);

  const handleSubmit = async (isAuto = false, subReason = 'manual', retryCount = 0) => {
    if (submitLock.current && retryCount === 0) return;
    
    if (!isAuto && isSubmitLocked) {
      return;
    }

    if (!isOnline && !isAuto) {
      toast.error('Network is offline. Your answers are saved locally. Please reconnect before submitting.', { id: 'submit-exam', duration: 5000 });
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    if (fullscreenWarningTimer.current) clearInterval(fullscreenWarningTimer.current);
    setFullscreenWarningCountdown(null);

    const toastMsg = retryCount > 0
      ? `Re-attempting secure submission (Attempt ${retryCount + 1}/3)...`
      : subReason === 'timer_expired' 
      ? 'Time limit reached. Submitting examination automatically...' 
      : subReason === 'security_violation'
      ? 'Security violation recorded. Submitting examination responses...'
      : 'Submitting examination responses securely...';
    toast.loading(toastMsg, { id: 'submit-exam' });
    
    try {
      const savedAnswers = JSON.parse(localStorage.getItem(`assessment_answers_${test._id}`) || '{}');
      const payload = questions.map(q => ({
        questionId: q._id,
        selectedOption: answers[q._id] || savedAnswers[q._id] || ''
      }));

      const testDurationMinutes = Number(test?.duration) > 0 ? Number(test.duration) : 30;
      const maxSeconds = testDurationMinutes * 60;
      const secondsSpent = Math.max(0, maxSeconds - timeRemaining);

      const finalSubType = subReason || (isAuto ? 'timer_expired' : 'manual');

      const { data } = await api.post('/results/submit', {
        testId: test._id,
        answers: payload,
        timeTaken: secondsSpent,
        submissionType: finalSubType
      });

      toast.success('Assessment submitted and evaluated successfully.', { id: 'submit-exam' });
      
      // Clean up localStorage items upon successful submission
      localStorage.removeItem(`assessment_answers_${test._id}`);
      localStorage.removeItem(`assessment_flagged_${test._id}`);
      localStorage.removeItem(`assessment_order_${test._id}`);

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      
      onFinish(data.result._id);
    } catch (err) {
      if (err.response?.status === 400 && err.response?.data?.message?.includes('already attempted')) {
        toast.success('Assessment submission already recorded.', { id: 'submit-exam' });
        localStorage.removeItem(`assessment_answers_${test._id}`);
        localStorage.removeItem(`assessment_flagged_${test._id}`);
        localStorage.removeItem(`assessment_order_${test._id}`);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        onFinish();
        return;
      }

      const isRetryable = retryCount < 2 && (
        !err.response || 
        err.code === 'ERR_NETWORK' || 
        err.code === 'ECONNABORTED' ||
        err.response?.status === 429 || 
        err.response?.status >= 500
      );

      if (isRetryable) {
        const delayMs = (retryCount + 1) * 2000;
        toast.loading(`Network hiccup detected. Retrying submission (${retryCount + 1}/3)...`, { id: 'submit-exam' });
        setTimeout(() => {
          handleSubmit(isAuto, subReason, retryCount + 1).catch((retryErr) => {
            console.error('Retry submission error:', retryErr);
          });
        }, delayMs);
        return;
      }

      submitLock.current = false;
      setSubmitting(false);
      toast.error(err.response?.data?.message || 'Submission failed. Your answers are saved locally. Please check your connection and try again.', { id: 'submit-exam', duration: 7000 });
    }
  };

  const autoSubmitRef = useRef(handleSubmit);
  useEffect(() => {
    autoSubmitRef.current = handleSubmit;
  });

  const testDurationMinutes = Number(test?.duration) > 0 ? Number(test.duration) : 30;

  const { timeRemaining, formatTime } = useTimer(testDurationMinutes * 60, () => {
    Promise.resolve(autoSubmitRef.current(true, 'timer_expired')).catch((err) => console.error('Timer auto-submit error:', err));
  });

  const maxSeconds = testDurationMinutes * 60;
  const secondsSpent = Math.max(0, maxSeconds - timeRemaining);
  const minSecondsRequired = Math.ceil(maxSeconds * 0.5);
  const lockSecondsRemaining = Math.max(0, minSecondsRequired - secondsSpent);
  const isSubmitLocked = lockSecondsRemaining > 0;

  const formatLockTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    const pad = (n) => (n < 10 ? `0${n}` : n);
    return `${pad(mins)}:${pad(remainingSecs)}`;
  };

  const handleOpenSubmitModal = () => {
    if (isSubmitLocked) return;
    setShowSubmitModal(true);
  };

  const triggerFullscreen = () => {
    const docEl = document.documentElement;
    if (docEl.requestFullscreen) docEl.requestFullscreen().catch(() => {});
    else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
    else if (docEl.msRequestFullscreen) docEl.msRequestFullscreen();

    setTimeout(() => {
      hasStartedExam.current = true;
      if (fullscreenWarningTimer.current) clearInterval(fullscreenWarningTimer.current);
      setFullscreenWarningCountdown(null);
    }, 1500);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement);
      setIsFullscreen(isFull);

      if (submitLock.current) return;

      if (isFull) {
        if (fullscreenWarningTimer.current) clearInterval(fullscreenWarningTimer.current);
        setFullscreenWarningCountdown(null);
      } else if (hasStartedExam.current) {
        if (isAttemptingPageExit.current) return;

        // Start 5-second countdown warning before forced auto-submit
        let count = 5;
        setFullscreenWarningCountdown(count);
        if (fullscreenWarningTimer.current) clearInterval(fullscreenWarningTimer.current);

        fullscreenWarningTimer.current = setInterval(() => {
          count -= 1;
          if (count <= 0) {
            clearInterval(fullscreenWarningTimer.current);
            setFullscreenWarningCountdown(null);
            if (!submitLock.current) {
              toast.error('SECURITY VIOLATION: Fullscreen exit / ESC key triggered. Automatic submission initiated.', { duration: 6000 });
              api.post('/violations/log', {
                testId: test._id,
                violationType: 'fullscreen_exit',
                autoSubmitted: true
              }).catch(() => {});
              Promise.resolve(autoSubmitRef.current(true, 'security_violation')).catch((err) => console.error('Violation auto-submit error:', err));
            }
          } else {
            setFullscreenWarningCountdown(count);
          }
        }, 1000);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      if (fullscreenWarningTimer.current) clearInterval(fullscreenWarningTimer.current);
    };
  }, [test._id]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (submitLock.current || !hasStartedExam.current) return;
      if (document.hidden) {
        setTabSwitches(prev => prev + 1);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!submitLock.current && hasStartedExam.current) {
        isAttemptingPageExit.current = true;
        setTimeout(() => {
          isAttemptingPageExit.current = false;
        }, 3000);

        e.preventDefault();
        e.returnValue = 'An active assessment is in progress. Leaving will cause your exam to be submitted automatically.';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (tabSwitches === 0 || submitLock.current || !hasStartedExam.current) return;

    const isAutoSubmit = tabSwitches >= 3;

    api.post('/violations/log', {
      testId: test._id,
      violationType: 'tab_switch',
      autoSubmitted: isAutoSubmit
    }).catch(() => {});

    if (isAutoSubmit) {
      toast.error('SECURITY VIOLATION: Maximum allowed tab switch limit reached. Exam submitted automatically.', { duration: 5000 });
      setTimeout(() => {
        Promise.resolve(autoSubmitRef.current(true, 'security_violation')).catch((err) => console.error('Tab-switch auto-submit error:', err));
      }, 500);
    } else {
      toast.error(
        `SECURITY WARNING: Tab switch detected (${tabSwitches}/3). Reaching 3 tab switches will automatically submit your exam.`,
        { duration: 6000 }
      );
    }
  }, [tabSwitches, test._id]);

  useEffect(() => {
    if (!isFullscreen || showSubmitModal || submitting || fullscreenWarningCountdown !== null || questions.length === 0) {
      return;
    }

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const q = questions[currentIdx];
      if (!q) return;

      const key = e.key.toLowerCase();
      const optionMap = { a: 'A', b: 'B', c: 'C', d: 'D', '1': 'A', '2': 'B', '3': 'C', '4': 'D' };

      if (optionMap[key]) {
        const targetLabel = optionMap[key];
        if (q.options?.some((opt) => opt.label === targetLabel)) {
          e.preventDefault();
          selectOption(q._id, targetLabel);
        }
        return;
      }

      if (key === 'arrowright' || key === 'n') {
        if (currentIdx < questions.length - 1) {
          e.preventDefault();
          nextQuestion();
        }
        return;
      }

      if (key === 'arrowleft' || key === 'p') {
        if (currentIdx > 0) {
          e.preventDefault();
          prevQuestion();
        }
        return;
      }

      if (key === 'f') {
        e.preventDefault();
        toggleFlag(q._id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, showSubmitModal, submitting, fullscreenWarningCountdown, questions, currentIdx, selectOption, nextQuestion, prevQuestion, toggleFlag]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <ClockLoader size="lg" color="#004f90" text="Downloading assessment paper securely..." />
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (!isFullscreen) {
    return createPortal(
      <div className="fixed inset-0 w-screen h-screen z-[9999] bg-[#f6f7f9] flex items-center justify-center p-4 md:p-6 overflow-y-auto font-sans">
        <div className="w-full max-w-[460px] bg-white border border-slate-200 rounded-xl p-6 md:p-7 space-y-5 my-auto shadow-sm">

          <div className="flex flex-col items-center space-y-2.5 text-center">
            <img
              src="/logo.png"
              alt="SDLC Logo"
              className="h-9 w-auto object-contain max-w-[160px]"
            />
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">Ready to begin</h1>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{test.title}</p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 flex items-center gap-3 text-left w-full">
            <div className="h-10 w-10 bg-[#eff6ff] border border-[#004f90]/20 text-[#004f90] rounded-lg flex items-center justify-center font-semibold font-mono text-xs shrink-0 uppercase">
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">{user?.name}</div>
              <div className="text-[11px] text-slate-500 font-mono truncate">
                {user?.rollNumber || user?.enrollmentId || user?.email}
                {user?.department ? ` · ${user.department}` : ''}
              </div>
            </div>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0">
              Verified
            </span>
          </div>

          <div className="space-y-2.5 text-left">
            <p className="text-xs font-semibold text-slate-700">Before you start</p>

            <div className="space-y-2">
              <div className="flex items-start gap-2.5 bg-slate-50 border border-slate-200/80 p-3 rounded-lg text-xs">
                <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-800 block">Fullscreen required</span>
                  <span className="text-slate-500 text-[11px] leading-relaxed block mt-0.5">
                    Stay in fullscreen mode until you submit. Exiting pauses your session.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 bg-slate-50 border border-slate-200/80 p-3 rounded-lg text-xs">
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-800 block">Tab switches are logged</span>
                  <span className="text-slate-500 text-[11px] leading-relaxed block mt-0.5">
                    Leaving this tab 3 times automatically submits your exam.
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 pt-1">
              Shortcuts: <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px]">A–D</kbd> answer,{' '}
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px]">←/→</kbd> navigate,{' '}
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px]">F</kbd> flag.
            </p>
          </div>

          <button
            type="button"
            onClick={triggerFullscreen}
            className="w-full bg-[#004f90] hover:bg-[#003c6e] text-white font-semibold py-2.5 rounded-lg text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Maximize className="h-4 w-4" />
            <span>Enter fullscreen & start</span>
          </button>
        </div>
      </div>,
      document.body
    );
  }

  const currentQuestion = questions[currentIdx];

  return (
    <div className="h-screen max-h-screen w-screen overflow-hidden bg-[#f6f7f9] flex flex-col select-none relative">
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center space-x-4">
          <img 
            src="/logo.png" 
            alt="SDLC Logo" 
            className="h-9 w-auto object-contain max-w-[150px]"
          />
          <div className="border-l border-slate-200 pl-4 flex flex-col justify-center">
            <span className="text-[10px] text-slate-500 font-medium leading-none">In progress</span>
            <h2 className="text-xs md:text-sm font-semibold text-slate-900 line-clamp-1 mt-1 leading-none">{test.title}</h2>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Live Network & Sync Status Pill */}
          {isOnline ? (
            <div
              className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium select-none"
              title="Connected. Responses are continuously backed up locally."
            >
              <Wifi className="h-3.5 w-3.5 text-emerald-600" />
              <span>Online</span>
            </div>
          ) : (
            <div
              className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium select-none"
              title="Internet disconnected. Local backup active."
            >
              <WifiOff className="h-3.5 w-3.5 text-red-600" />
              <span>Offline</span>
            </div>
          )}

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 p-2 rounded-xl transition-all cursor-pointer shadow-sm shrink-0"
            title="Toggle Question Navigator"
          >
            <LayoutGrid className="h-5 w-5 text-[#004f90]" />
          </button>

          {/* Live Timer */}
          <Timer formatTime={formatTime} timeRemaining={timeRemaining} />
        </div>
      </header>

      {/* Offline Notice Banner (Visible when network drops during exam) */}
      {!isOnline && (
        <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-md z-20 shrink-0 select-none">
          <div className="flex items-center space-x-2.5 mx-auto text-center">
            <WifiOff className="h-4 w-4 shrink-0 animate-pulse text-rose-200" />
            <span>
              <strong>Connection Offline:</strong> Responses are securely saved on this device. Do not close or refresh this tab. Online sync will resume automatically once connected.
            </span>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="flex-grow flex flex-col lg:flex-row relative min-h-0 overflow-hidden bg-[#f6f7f9]">
        
        {/* Backdrop Overlay for mobile drawer */}
        {isSidebarOpen && (
          <button
            type="button"
            aria-label="Close question navigator"
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-30 lg:hidden cursor-pointer border-0 p-0"
          />
        )}

        {/* Left Side: Question Navigator Grid */}
        <aside className={`
          fixed lg:relative top-0 lg:top-auto bottom-0 lg:bottom-auto left-0 z-40 
          w-72 bg-white border-r border-slate-200 p-5 
          flex flex-col h-full min-h-0 overflow-hidden shrink-0
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          {/* Navigator Title */}
          <div className="shrink-0 pb-3.5 border-b border-slate-100 mb-4 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-700 pl-2 border-l-2 border-[#004f90]">
              Questions
            </h3>
            <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md tabular-nums">
              {Object.values(answers).filter(Boolean).length} / {questions.length}
            </span>
          </div>

          {/* Grid Box (Scrollable) */}
          <div className="flex-grow overflow-y-auto min-h-0 pr-1 mb-4">
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = !!answers[q._id];
                const isFlagged = flagged[q._id];

                let boxStyles = 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900';
                if (isCurrent) {
                  boxStyles = 'bg-[#eff6ff] text-[#004f90] border-[#004f90] font-semibold ring-1 ring-[#004f90]/20';
                } else if (isFlagged) {
                  boxStyles = 'bg-amber-50 border-amber-300 text-amber-800 font-semibold';
                } else if (isAnswered) {
                  boxStyles = 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold';
                }

                return (
                  <button
                    key={q._id}
                    type="button"
                    onClick={() => {
                      navigateTo(idx);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-10 h-10 rounded-lg text-xs font-mono tabular-nums transition-colors border flex items-center justify-center cursor-pointer ${boxStyles}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar Footer (Violations alerts if active) */}
          {tabSwitches > 0 && (
            <div className="shrink-0 border-t border-slate-100 pt-4 mt-auto bg-white z-10">
              <div className="bg-red-50 border border-red-200 text-red-700 p-2.5 rounded-lg text-xs flex items-center space-x-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                <span>Warnings: {tabSwitches}/3</span>
              </div>
            </div>
          )}
        </aside>

        {/* Center/Right Workspace: Question Panel */}
        <main className="flex-grow flex flex-col min-h-0 bg-[#f6f7f9] relative overflow-hidden">
          {/* Scrollable Question Content Area */}
          <div className="flex-grow overflow-y-auto p-5 sm:p-8 w-full max-w-[780px] mx-auto select-none pb-24">
            <div className="space-y-4">
              <QuestionCard
                question={currentQuestion}
                selectedOption={answers[currentQuestion?._id]}
                onSelectOption={(label) => selectOption(currentQuestion._id, label)}
                questionNumber={currentIdx + 1}
                totalQuestions={questions.length}
              />

              {/* Quick Actions & Keyboard Shortcut Hint */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleFlag(currentQuestion._id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors border cursor-pointer ${
                      flagged[currentQuestion?._id]
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{flagged[currentQuestion?._id] ? 'Unflag' : 'Flag for review'}</span>
                  </button>

                  {answers[currentQuestion?._id] && (
                    <button
                      type="button"
                      onClick={() => selectOption(currentQuestion._id, '')}
                      className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <p className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400">
                  <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">A–D</kbd> select</span>
                  <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">←/→</kbd> move</span>
                  <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">F</kbd> flag</span>
                </p>
              </div>
            </div>
          </div>

          {/* Action Footer Controls (Pinned at bottom) */}
          <div className="shrink-0 bg-white border-t border-slate-200 px-6 py-3.5 flex items-center justify-between relative z-10 w-full">
            <div className="max-w-4xl mx-auto w-full flex items-center justify-between gap-4">
              <button
                onClick={prevQuestion}
                disabled={currentIdx === 0}
                className="flex items-center space-x-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50 px-6 py-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer shadow-sm active:scale-[0.98]"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
                <span>Previous</span>
              </button>

              <div className="flex items-center space-x-3 shrink-0">
                {currentIdx < questions.length - 1 && (
                  <button
                    onClick={nextQuestion}
                    className="flex items-center space-x-2 bg-[#004f90] hover:bg-[#003c6e] text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md shadow-[#004f90]/10 hover:shadow-lg active:scale-[0.98]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4.5 w-4.5" />
                  </button>
                )}

                {!isOnline ? (
                  <button
                    disabled={true}
                    className="flex items-center space-x-2 bg-slate-100 border border-slate-200 text-slate-400 font-extrabold px-6 py-2.5 rounded-xl text-xs cursor-not-allowed shrink-0"
                    title="Submission paused because internet is offline. Reconnect to submit your test. Your answers are stored safely in local memory."
                  >
                    <WifiOff className="h-4 w-4 text-slate-400 animate-pulse" />
                    <span>Waiting for Network...</span>
                  </button>
                ) : isSubmitLocked ? (
                  <button
                    disabled={true}
                    className="flex items-center space-x-2 bg-slate-100 border border-slate-200 text-slate-400 font-extrabold px-6 py-2.5 rounded-xl text-xs cursor-not-allowed shrink-0"
                    title="You can submit the test after spending at least 50% of the exam time."
                  >
                    <Lock className="h-4 w-4 text-slate-400" />
                    <span>Submit Locked ({formatLockTime(lockSecondsRemaining)})</span>
                  </button>
                ) : (
                  <button
                    onClick={handleOpenSubmitModal}
                    className="flex items-center space-x-2 bg-gradient-to-r from-amber-500 to-[#F7931A] hover:from-emerald-500 hover:to-emerald-600 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs border border-amber-600/30 shadow-md shadow-amber-500/10 hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    <span>Submit Assessment</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Confirmation Submit Modal Overlay */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs px-4">
          <div className="bg-white max-w-sm w-full rounded-2xl p-6 space-y-5 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
              <AlertTriangle className="w-7 h-7 text-[#F7931A]" />
            </div>
            
            <div className="space-y-2">
              <h4 className="text-lg font-bold text-slate-900 font-poppins">Submit Examination?</h4>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                You have answered <span className="text-[#004f90] font-black text-sm">{Object.values(answers).filter(Boolean).length}</span> out of <span className="text-[#004f90] font-black text-sm">{questions.length}</span> questions. Once submitted, you cannot modify your answers.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                disabled={submitting}
                className="py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  handleSubmit(false).catch((err) => console.error('Manual submission error:', err));
                }}
                disabled={submitting}
                className="py-2.5 px-4 bg-[#004f90] hover:bg-[#003c6e] text-white font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <span>Yes, Submit</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Fullscreen Warning Countdown Modal Overlay */}
      {fullscreenWarningCountdown !== null && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm px-4">
          <div className="bg-white max-w-md w-full rounded-xl p-6 shadow-xl border border-red-200 text-center space-y-4">
            <div className="h-12 w-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center border border-red-200 mx-auto">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <h4 className="text-lg font-bold text-slate-900">Fullscreen exited</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Return to fullscreen mode to continue your assessment.
              </p>
              <div className="py-2">
                <span className="text-3xl font-bold text-red-600 font-mono tabular-nums">
                  {fullscreenWarningCountdown}s
                </span>
                <p className="text-[11px] text-slate-500 mt-1">
                  Auto-submits when the countdown hits zero.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={triggerFullscreen}
              className="w-full bg-[#004f90] hover:bg-[#003c6e] text-white font-semibold py-2.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Maximize className="h-4 w-4" />
              <span>Return to fullscreen</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestEngine;
