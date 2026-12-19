import React, { useState, useEffect, useMemo } from 'react';
import api from '../../utils/api.js';
import { parsePdfToText } from '../../utils/pdfParser.js';
import { parseTextToQuestions } from '../../utils/questionParser.js';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  AlertCircle,
  FileText,
  Users,
  ListChecks
} from 'lucide-react';
import ClockLoader from '../shared/ClockLoader.jsx';
import toast from 'react-hot-toast';

import TestSettingsForm from './tests/TestSettingsForm.jsx';
import QuestionEditor from './tests/QuestionEditor.jsx';
import BulkQuestionImportModal from './tests/BulkQuestionImportModal.jsx';

const HOUR_OPTIONS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const createEmptyQuestion = () => ({
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctAnswer: 'A',
  marks: 1
});

const parseDateTime = (dateStr, hourStr, minStr, ampmStr) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  let hours = Number(hourStr);
  if (hours === 0) {
    hours = ampmStr === 'PM' ? 12 : 0;
  } else {
    if (ampmStr === 'PM' && hours < 12) hours += 12;
    if (ampmStr === 'AM' && hours === 12) hours = 0;
  }
  const dt = new Date(year, month - 1, day, hours, Number(minStr));
  return Number.isNaN(dt.getTime()) ? null : dt;
};

const formatSummaryDate = (dt) => {
  if (!dt) return 'Not set';
  return `${dt.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}, ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}`;
};

const CreateTest = ({ testToEdit, onSave, onCancel }) => {
  const isEditing = Boolean(testToEdit);

  // Studio Tab State
  const [activeSection, setActiveSection] = useState('details'); // 'details' | 'audience' | 'questions'
  const [isSaving, setIsSaving] = useState(false);

  // Metadata form states
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [duration, setDuration] = useState('30');
  const [customPassMark, setCustomPassMark] = useState(
    testToEdit?.passMark !== undefined ? String(testToEdit.passMark) : ''
  );
  const [status, setStatus] = useState(testToEdit ? testToEdit.status : 'active');
  const [showResultsToStudents, setShowResultsToStudents] = useState(true);

  // Clean 12-hour AM/PM Time States (01-12, no confusing 00 hour)
  const [startDate, setStartDate] = useState('');
  const [startHour, setStartHour] = useState('09');
  const [startMinute, setStartMinute] = useState('00');
  const [startAmpm, setStartAmpm] = useState('AM');

  const [endDate, setEndDate] = useState('');
  const [endHour, setEndHour] = useState('06');
  const [endMinute, setEndMinute] = useState('00');
  const [endAmpm, setEndAmpm] = useState('PM');

  // Category Mode & Cohort targeting controls ('college' | 'institute')
  const [categoryMode, setCategoryMode] = useState('college');
  const [selectedDepts, setSelectedDepts] = useState(['All Departments']);
  const [selectedYears, setSelectedYears] = useState(['All Years']);
  const [selectedBatches, setSelectedBatches] = useState(['All Batches']);
  const [selectedCenters, setSelectedCenters] = useState(['All Branches']);

  const [deptList, setDeptList] = useState([]);
  const [allBatches, setAllBatches] = useState([]);
  const [centerList, setCenterList] = useState([]);

  // Questions state
  const [questions, setQuestions] = useState([createEmptyQuestion()]);
  const [collapsedMap, setCollapsedMap] = useState({});
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Bulk Import state
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [parsedQuestions, setParsedQuestions] = useState([]);

  // Load Metadata Catalogs
  useEffect(() => {
    Promise.all([
      api.get('/cohorts/departments'),
      api.get('/cohorts/batches'),
      api.get('/cohorts/centers')
    ])
      .then(([deptRes, batchRes, centerRes]) => {
        if (Array.isArray(deptRes.data)) {
          setDeptList(deptRes.data.filter((d) => d.isActive !== false).map((d) => d.code));
        }
        if (Array.isArray(batchRes.data)) {
          setAllBatches(batchRes.data.filter((b) => b.isActive !== false));
        }
        if (Array.isArray(centerRes.data)) {
          setCenterList(centerRes.data.filter((c) => c.isActive !== false).map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  const batchList = allBatches
    .filter((b) => (categoryMode === 'college' ? b.category === 'college' : b.category !== 'college'))
    .map((b) => b.name);

  const toggleMulti = (list, setter, allValue, value) => {
    if (value === allValue) {
      setter([allValue]);
      return;
    }
    let updated = list.filter((item) => item !== allValue);
    if (updated.includes(value)) {
      updated = updated.filter((item) => item !== value);
    } else {
      updated.push(value);
    }
    setter(updated.length === 0 ? [allValue] : updated);
  };

  const toggleTargetDept = (dept) =>
    toggleMulti(selectedDepts, setSelectedDepts, 'All Departments', dept);
  const toggleTargetYear = (yr) =>
    toggleMulti(selectedYears, setSelectedYears, 'All Years', yr);
  const toggleTargetBatch = (bt) =>
    toggleMulti(selectedBatches, setSelectedBatches, 'All Batches', bt);
  const toggleTargetCenter = (c) =>
    toggleMulti(selectedCenters, setSelectedCenters, 'All Branches', c);

  // Pre-fill fields and fetch questions if editing
  useEffect(() => {
    if (!isEditing) return;

    setTitle(testToEdit.title || '');
    setDuration(testToEdit.duration || '30');
    setSubject(testToEdit.subject || '');
    setDescription(testToEdit.description || '');
    setInstructions(testToEdit.instructions || '');
    if (testToEdit.passMark !== undefined) {
      setCustomPassMark(String(testToEdit.passMark));
    }
    setStatus(testToEdit.status === 'ended' ? 'active' : (testToEdit.status || 'draft'));
    setShowResultsToStudents(
      testToEdit.showResultsToStudents !== undefined ? testToEdit.showResultsToStudents : true
    );

    if (testToEdit.categoryMode) {
      setCategoryMode(testToEdit.categoryMode);
    } else if (testToEdit.assignedTo?.length > 0) {
      const isInst = testToEdit.assignedTo.some(
        (a) =>
          a.department === 'SDLC' ||
          ['Karur', 'Coimbatore', 'Namakkal', 'Dindigul', 'Chennai'].includes(a.year)
      );
      setCategoryMode(isInst ? 'institute' : 'college');
    }

    if (testToEdit.assignedTo?.length > 0) {
      const uniqueBatches = [...new Set(testToEdit.assignedTo.map((a) => a.batch).filter(Boolean))];
      const uniqueDepts = [...new Set(testToEdit.assignedTo.map((a) => a.department).filter(Boolean))];
      const uniqueYears = [...new Set(testToEdit.assignedTo.map((a) => a.year).filter(Boolean))];

      if (uniqueBatches.length > 0) setSelectedBatches(uniqueBatches);
      if (uniqueDepts.length > 0) setSelectedDepts(uniqueDepts);
      if (uniqueYears.length > 0) {
        setSelectedYears(uniqueYears);
        setSelectedCenters(uniqueYears);
      }
    }

    const pad = (n) => String(n).padStart(2, '0');
    if (testToEdit.startTime) {
      const d = new Date(testToEdit.startTime);
      if (!Number.isNaN(d.getTime())) {
        setStartDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
        let hour = d.getHours();
        const ampm = hour >= 12 ? 'PM' : 'AM';
        hour = hour % 12 || 12;
        setStartHour(pad(hour));
        setStartMinute(pad(d.getMinutes()));
        setStartAmpm(ampm);
      }
    }

    if (testToEdit.endTime) {
      const d = new Date(testToEdit.endTime);
      if (!Number.isNaN(d.getTime())) {
        setEndDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
        let hour = d.getHours();
        const ampm = hour >= 12 ? 'PM' : 'AM';
        hour = hour % 12 || 12;
        setEndHour(pad(hour));
        setEndMinute(pad(d.getMinutes()));
        setEndAmpm(ampm);
      }
    }

    const fetchQuestions = async () => {
      setLoadingQuestions(true);
      try {
        const { data } = await api.get(`/tests/${testToEdit._id}/questions`);
        if (data?.length > 0) {
          setQuestions(
            data.map((q) => ({
              questionText: q.questionText,
              optionA: q.options.find((o) => o.label === 'A')?.text || '',
              optionB: q.options.find((o) => o.label === 'B')?.text || '',
              optionC: q.options.find((o) => o.label === 'C')?.text || '',
              optionD: q.options.find((o) => o.label === 'D')?.text || '',
              correctAnswer: q.correctAnswer,
              marks: q.marks || 1
            }))
          );
        }
      } catch (err) {
        console.error(err);
        toast.error('Unable to load assessment questions.');
      } finally {
        setLoadingQuestions(false);
      }
    };
    fetchQuestions().catch((err) => console.error('Failed to fetch questions:', err));
  }, [testToEdit, isEditing]);

  // Question CRUD
  const addQuestion = () => {
    const nextIdx = questions.length;
    setQuestions([...questions, createEmptyQuestion()]);
    setCollapsedMap((prev) => ({ ...prev, [nextIdx]: false }));
  };

  const duplicateQuestion = (index) => {
    const copy = { ...questions[index] };
    const updated = [...questions];
    updated.splice(index + 1, 0, copy);
    setQuestions(updated);
    setCollapsedMap({});
    toast.success(`Duplicated Q${index + 1} as Q${index + 2}`);
  };

  const moveQuestion = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;
    const updated = [...questions];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    setQuestions(updated);
    setCollapsedMap({});
  };

  const removeQuestion = (index) => {
    if (questions.length === 1) {
      return toast.error('An assessment must contain at least one question.');
    }
    setQuestions(questions.filter((_, idx) => idx !== index));
    setCollapsedMap({});
  };

  const updateQuestionField = (index, field, value) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const handleToggleCollapse = (idx) => {
    setCollapsedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleExpandAll = () => setCollapsedMap({});

  const handleCollapseAll = () => {
    const next = {};
    questions.forEach((_, idx) => {
      next[idx] = true;
    });
    setCollapsedMap(next);
  };

  // Bulk import handlers
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isTxt = file.type === 'text/plain' || file.name.endsWith('.txt');
    const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');

    if (!isTxt && !isPdf) {
      return toast.error('Please upload a valid plain text (.txt) or PDF (.pdf) document.');
    }

    const loader = toast.loading('Reading document file...');
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        let text = '';
        if (isPdf) {
          toast.loading('Parsing PDF content...', { id: loader });
          text = await parsePdfToText(event.target.result);
        } else {
          text = event.target.result;
        }

        const parsed = parseTextToQuestions(text);
        setParsedQuestions(parsed);
        toast.success(`Extracted ${parsed.length} questions from document.`, { id: loader });
      } catch (err) {
        console.error(err);
        toast.error(err.message || 'Unable to parse document content.', { id: loader });
      }
    };
    reader.onerror = () => {
      toast.error('Unable to read document file.', { id: loader });
    };

    if (isPdf) {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file);
    }
  };

  const handleRemovePreviewQuestion = (index) => {
    setParsedQuestions(parsedQuestions.filter((_, i) => i !== index));
  };

  const handleSetPreviewCorrectAnswer = (qIndex, label) => {
    const updated = [...parsedQuestions];
    updated[qIndex].correctAnswer = label;
    setParsedQuestions(updated);
  };

  const handleBulkImportSubmit = () => {
    if (parsedQuestions.length === 0) {
      return toast.error('No valid questions found to import.');
    }

    const validQuestions = parsedQuestions.filter((q) => {
      const hasText = q.questionText?.trim().length > 0;
      const optA = q.options.find((o) => o.label === 'A')?.text.trim();
      const optB = q.options.find((o) => o.label === 'B')?.text.trim();
      return hasText && optA && optB;
    });

    if (validQuestions.length === 0) {
      return toast.error('Every question must contain text and at least Option A and Option B.');
    }

    if (validQuestions.length < parsedQuestions.length) {
      toast(`Skipped ${parsedQuestions.length - validQuestions.length} incomplete question fragment(s).`);
    }

    const finalQuestions = validQuestions.map((q) => {
      const optA = q.options.find((o) => o.label === 'A')?.text || '';
      const optB = q.options.find((o) => o.label === 'B')?.text || '';
      const optC = q.options.find((o) => o.label === 'C')?.text || '';
      const optD = q.options.find((o) => o.label === 'D')?.text || '';

      let correct = q.correctAnswer;
      const selected = q.options.find((o) => o.label === correct);
      if (!selected || !selected.text.trim()) {
        correct = 'A';
      }

      return {
        questionText: q.questionText.trim(),
        optionA: optA,
        optionB: optB,
        optionC: optC,
        optionD: optD,
        correctAnswer: correct,
        marks: 1
      };
    });

    const isSingleBlank =
      questions.length === 1 &&
      !questions[0].questionText.trim() &&
      !questions[0].optionA.trim() &&
      !questions[0].optionB.trim();

    setQuestions(isSingleBlank ? finalQuestions : [...questions, ...finalQuestions]);
    setCollapsedMap({});
    toast.success(`Imported ${finalQuestions.length} questions.`);
    setParsedQuestions([]);
    setShowBulkModal(false);
  };

  // Derived Metrics & Live Validation
  const totalMarks = useMemo(
    () => questions.reduce((sum, q) => sum + (Number(q.marks) > 0 ? Number(q.marks) : 1), 0),
    [questions]
  );

  const currentPassMark =
    customPassMark !== '' && !Number.isNaN(Number(customPassMark))
      ? Math.max(1, Math.min(totalMarks || 1, Number(customPassMark)))
      : Math.ceil((totalMarks || 1) * 0.4);

  const passPercent = totalMarks > 0 ? Math.round((currentPassMark / totalMarks) * 100) : 40;

  const startDateTime = useMemo(
    () => parseDateTime(startDate, startHour, startMinute, startAmpm),
    [startDate, startHour, startMinute, startAmpm]
  );
  const endDateTime = useMemo(
    () => parseDateTime(endDate, endHour, endMinute, endAmpm),
    [endDate, endHour, endMinute, endAmpm]
  );

  const scheduleError =
    startDateTime && endDateTime && endDateTime <= startDateTime
      ? 'Closing time must be later than opening time.'
      : '';

  const detailsValid = Boolean(title.trim() && subject.trim() && Number(duration) >= 1);
  const scheduleValid = Boolean(startDateTime && endDateTime && !scheduleError);

  const incompleteQuestionCount = useMemo(
    () =>
      questions.filter(
        (q) =>
          !q.questionText?.trim() ||
          !q.optionA?.trim() ||
          !q.optionB?.trim() ||
          !q[`option${q.correctAnswer}`]?.trim()
      ).length,
    [questions]
  );

  const questionsValid = questions.length > 0 && incompleteQuestionCount === 0;

  const audienceSummary = useMemo(() => {
    if (categoryMode === 'institute') {
      const b = selectedBatches.includes('All Batches')
        ? 'All courses'
        : `${selectedBatches.length} course(s)`;
      const c = selectedCenters.includes('All Branches')
        ? 'All branches'
        : `${selectedCenters.length} branch(es)`;
      return `${b} · ${c}`;
    }
    const d = selectedDepts.includes('All Departments')
      ? 'All depts'
      : `${selectedDepts.length} dept(s)`;
    const y = selectedYears.includes('All Years')
      ? 'All years'
      : `${selectedYears.length} year(s)`;
    const b = selectedBatches.includes('All Batches')
      ? 'All batches'
      : `${selectedBatches.length} batch(es)`;
    return `${d} · ${y} · ${b}`;
  }, [categoryMode, selectedBatches, selectedCenters, selectedDepts, selectedYears]);

  const handleSave = async (overrideStatus = null) => {
    if (!detailsValid) {
      setActiveSection('details');
      return toast.error('Please enter a title, subject, and valid duration.');
    }

    if (!scheduleValid) {
      setActiveSection('details');
      return toast.error(scheduleError || 'Please select valid opening and closing dates.');
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setActiveSection('questions');
        setCollapsedMap((prev) => ({ ...prev, [i]: false }));
        return toast.error(`Please enter question text for Q${i + 1}.`);
      }
      if (!q.optionA.trim() || !q.optionB.trim()) {
        setActiveSection('questions');
        setCollapsedMap((prev) => ({ ...prev, [i]: false }));
        return toast.error(`Please fill in Option A and Option B for Q${i + 1}.`);
      }
      const selectedField = `option${q.correctAnswer}`;
      if (!q[selectedField]?.trim()) {
        setActiveSection('questions');
        setCollapsedMap((prev) => ({ ...prev, [i]: false }));
        return toast.error(`Q${i + 1} marks Option ${q.correctAnswer} as correct, but it is empty.`);
      }
    }

    const assignedCombinations = [];
    if (categoryMode === 'institute') {
      const batchesToAssign = selectedBatches.length > 0 ? selectedBatches : ['All Batches'];
      const centersToAssign = selectedCenters.length > 0 ? selectedCenters : ['All Branches'];
      for (const b of batchesToAssign) {
        for (const c of centersToAssign) {
          assignedCombinations.push({ department: 'SDLC', batch: b, year: c });
        }
      }
    } else {
      const deptsToAssign = selectedDepts.length > 0 ? selectedDepts : ['All Departments'];
      const batchesToAssign = selectedBatches.length > 0 ? selectedBatches : ['All Batches'];
      const yearsToAssign = selectedYears.length > 0 ? selectedYears : ['All Years'];
      for (const d of deptsToAssign) {
        for (const b of batchesToAssign) {
          for (const y of yearsToAssign) {
            assignedCombinations.push({ department: d, batch: b, year: y });
          }
        }
      }
    }

    const requestedStatus = overrideStatus || status;
    const finalStatus =
      requestedStatus === 'ended' && endDateTime > new Date() ? 'active' : requestedStatus;

    const testPayload = {
      title: title.trim(),
      subject: subject.trim(),
      description: description.trim(),
      instructions: instructions.trim(),
      duration: Number(duration),
      totalMarks,
      passMark: currentPassMark,
      startTime: startDateTime,
      endTime: endDateTime,
      status: finalStatus,
      categoryMode: categoryMode || 'college',
      showResultsToStudents,
      assignedTo: assignedCombinations
    };

    setIsSaving(true);
    const toastId = toast.loading(
      overrideStatus === 'draft'
        ? 'Saving draft...'
        : isEditing
        ? 'Updating assessment...'
        : 'Publishing assessment...'
    );

    try {
      let testId;
      if (isEditing) {
        testId = testToEdit._id;
        await api.put(`/tests/${testId}`, testPayload);
      } else {
        const { data } = await api.post('/tests/create', testPayload);
        testId = data._id;
      }

      const questionsPayload = questions.map((q) => {
        const options = [
          { label: 'A', text: q.optionA.trim() },
          { label: 'B', text: q.optionB.trim() }
        ];
        if (q.optionC?.trim()) options.push({ label: 'C', text: q.optionC.trim() });
        if (q.optionD?.trim()) options.push({ label: 'D', text: q.optionD.trim() });
        return {
          questionText: q.questionText.trim(),
          options,
          correctAnswer: q.correctAnswer,
          marks: Number(q.marks) > 0 ? Number(q.marks) : 1
        };
      });

      await api.post(`/questions/sync/${testId}`, questionsPayload);

      toast.success(
        overrideStatus === 'draft'
          ? 'Draft saved.'
          : isEditing
          ? 'Assessment updated.'
          : 'Assessment published.',
        { id: toastId }
      );
      onSave();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save assessment.', { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  if (loadingQuestions) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <ClockLoader size="lg" color="#004f90" text="Loading assessment and questions..." />
      </div>
    );
  }

  const tabs = [
    {
      id: 'details',
      label: 'Details & Schedule',
      icon: FileText,
      hasIssue: !detailsValid || !scheduleValid
    },
    {
      id: 'audience',
      label: 'Target Audience',
      icon: Users,
      hasIssue: false
    },
    {
      id: 'questions',
      label: `Questions`,
      count: questions.length,
      icon: ListChecks,
      hasIssue: !questionsValid
    }
  ];

  const statusMeta =
    status === 'active'
      ? { label: 'Active', dot: 'bg-emerald-500', text: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
      : status === 'ended'
      ? { label: 'Ended', dot: 'bg-slate-400', text: 'text-slate-600 bg-slate-100 border-slate-200' }
      : { label: 'Draft', dot: 'bg-amber-500', text: 'text-amber-800 bg-amber-50 border-amber-200' };

  const checklist = [
    {
      label: 'Title, subject & duration',
      done: detailsValid,
      target: 'details'
    },
    {
      label: 'Valid open & close window',
      done: scheduleValid,
      target: 'details'
    },
    {
      label:
        incompleteQuestionCount === 0
          ? `${questions.length} ${questions.length === 1 ? 'question' : 'questions'} ready`
          : `${incompleteQuestionCount} incomplete ${incompleteQuestionCount === 1 ? 'question' : 'questions'}`,
      done: questionsValid,
      target: 'questions'
    }
  ];

  return (
    <div className="text-left pb-14 space-y-5">
      {/* Studio Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back to assessments"
            className="p-2 -ml-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <button
                type="button"
                onClick={onCancel}
                className="hover:text-slate-800 cursor-pointer"
              >
                Assessments
              </button>
              <span className="text-slate-300">/</span>
              <span className="text-slate-700 font-medium">
                {isEditing ? 'Edit' : 'New assessment'}
              </span>
            </div>

            <div className="flex items-center gap-2.5 mt-0.5">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight truncate">
                {title.trim() || (isEditing ? 'Untitled Assessment' : 'Create Assessment')}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-medium shrink-0 ${statusMeta.text}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                {statusMeta.label}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={isSaving}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving}
            className="px-4 py-2 bg-[#004f90] hover:bg-[#003c6e] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            {isEditing ? 'Save changes' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Studio 3-Tab Switcher */}
      <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 shrink-0 cursor-pointer ${
                active
                  ? 'border-[#004f90] text-slate-900 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#004f90]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                    active
                      ? 'bg-[#eff6ff] text-[#004f90] font-semibold'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {tab.hasIssue && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-amber-500"
                  title="Needs attention"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 2-Column Studio Workspace + Sticky Summary Rail */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Main Active Tab Pane */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          className="flex-1 min-w-0 w-full"
        >
          {(activeSection === 'details' || activeSection === 'audience') && (
            <TestSettingsForm
              section={activeSection}
              title={title}
              setTitle={setTitle}
              subject={subject}
              setSubject={setSubject}
              duration={duration}
              setDuration={setDuration}
              customPassMark={customPassMark}
              setCustomPassMark={setCustomPassMark}
              currentPassMark={currentPassMark}
              totalMarks={totalMarks}
              status={status}
              setStatus={setStatus}
              showResultsToStudents={showResultsToStudents}
              setShowResultsToStudents={setShowResultsToStudents}
              startDate={startDate}
              setStartDate={setStartDate}
              startHour={startHour}
              setStartHour={setStartHour}
              startMinute={startMinute}
              setStartMinute={setStartMinute}
              startAmpm={startAmpm}
              setStartAmpm={setStartAmpm}
              endDate={endDate}
              setEndDate={setEndDate}
              endHour={endHour}
              setEndHour={setEndHour}
              endMinute={endMinute}
              setEndMinute={setEndMinute}
              endAmpm={endAmpm}
              setEndAmpm={setEndAmpm}
              hourOptions={HOUR_OPTIONS}
              minuteOptions={MINUTE_OPTIONS}
              scheduleError={scheduleError}
              categoryMode={categoryMode}
              setCategoryMode={setCategoryMode}
              selectedDepts={selectedDepts}
              toggleTargetDept={toggleTargetDept}
              selectedYears={selectedYears}
              toggleTargetYear={toggleTargetYear}
              selectedBatches={selectedBatches}
              toggleTargetBatch={toggleTargetBatch}
              selectedCenters={selectedCenters}
              toggleTargetCenter={toggleTargetCenter}
              deptList={deptList}
              batchList={batchList}
              centerList={centerList}
              description={description}
              setDescription={setDescription}
              instructions={instructions}
              setInstructions={setInstructions}
            />
          )}

          {activeSection === 'questions' && (
            <QuestionEditor
              questions={questions}
              totalMarks={totalMarks}
              collapsedMap={collapsedMap}
              onToggleCollapse={handleToggleCollapse}
              onExpandAll={handleExpandAll}
              onCollapseAll={handleCollapseAll}
              addQuestion={addQuestion}
              duplicateQuestion={duplicateQuestion}
              moveQuestion={moveQuestion}
              removeQuestion={removeQuestion}
              updateQuestionField={updateQuestionField}
              onOpenBulkModal={() => setShowBulkModal(true)}
            />
          )}
        </form>

        {/* Right Sticky Summary Rail */}
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100">
            <h2 className="text-xs font-semibold text-slate-900">Summary</h2>
          </div>

          <div className="p-4 space-y-4 text-xs">
            <dl className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Track</dt>
                <dd className="font-medium text-slate-900">
                  {categoryMode === 'institute' ? 'SDLC Institute' : 'College'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Duration</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {duration || 0} min
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Questions</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {questions.length}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Total marks</dt>
                <dd className="font-medium text-slate-900 tabular-nums">{totalMarks}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Pass mark</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {currentPassMark} ({passPercent}%)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Results</dt>
                <dd className="font-medium text-slate-900">
                  {showResultsToStudents ? 'Shown' : 'Hidden'}
                </dd>
              </div>
            </dl>

            <div className="border-t border-slate-100 pt-3.5 space-y-2">
              <div>
                <span className="text-slate-500 block">Opens</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {formatSummaryDate(startDateTime)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Closes</span>
                <span
                  className={`font-medium tabular-nums ${
                    scheduleError ? 'text-red-600' : 'text-slate-800'
                  }`}
                >
                  {formatSummaryDate(endDateTime)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Audience</span>
                <span className="font-medium text-slate-800">{audienceSummary}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3.5 space-y-2">
              <span className="text-slate-500 font-medium block">Readiness</span>
              <ul className="space-y-1.5">
                {checklist.map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => setActiveSection(item.target)}
                      className="w-full flex items-center gap-2 text-left py-0.5 hover:text-[#004f90] transition-colors cursor-pointer"
                    >
                      {item.done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : item.target === 'questions' && incompleteQuestionCount > 0 ? (
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      )}
                      <span className={item.done ? 'text-slate-700' : 'text-slate-500'}>
                        {item.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {activeSection !== 'questions' && (
              <button
                type="button"
                onClick={() => setActiveSection(activeSection === 'details' ? 'audience' : 'questions')}
                className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold text-xs transition-colors cursor-pointer"
              >
                {activeSection === 'details' ? 'Continue to Audience' : 'Continue to Questions'}
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Bulk Import Modal */}
      <BulkQuestionImportModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        handleFileUpload={handleFileUpload}
        parsedQuestions={parsedQuestions}
        handleRemovePreviewQuestion={handleRemovePreviewQuestion}
        handleSetPreviewCorrectAnswer={handleSetPreviewCorrectAnswer}
        handleBulkImportSubmit={handleBulkImportSubmit}
      />
    </div>
  );
};

export default CreateTest;
