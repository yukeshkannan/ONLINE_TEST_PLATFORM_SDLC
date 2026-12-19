import React, { useState, useMemo } from 'react';
import {
  ChevronDown,
  Clock,
  GraduationCap,
  BookOpen,
  Check,
  Search,
  AlertCircle
} from 'lucide-react';

const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const MultiSelectGroup = ({
  title,
  helper,
  allLabel,
  allValue,
  options,
  selected,
  onToggle,
  suffix = '',
  searchable = false
}) => {
  const [query, setQuery] = useState('');
  const isAll = selected.includes(allValue);

  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const q = query.toLowerCase();
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
          {helper && <p className="text-xs text-slate-500 mt-0.5">{helper}</p>}
        </div>
        <span className="text-xs font-medium text-slate-600 tabular-nums shrink-0">
          {isAll ? `All selected` : `${selected.length} selected`}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onToggle(allValue)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            isAll
              ? 'bg-[#eff6ff] border-[#004f90] text-[#004f90]'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          {isAll && <Check className="w-3.5 h-3.5" />}
          <span>{allLabel}</span>
        </button>

        {searchable && options.length > 6 && (
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${title.toLowerCase()}...`}
              className="w-full h-8 pl-8 pr-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#004f90] outline-none"
            />
          </div>
        )}
      </div>

      {options.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-2">No items available in catalog yet.</p>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-slate-400 py-2">No matches for "{query}".</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {filtered.map((item) => {
            const checked = selected.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => onToggle(item)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                  checked
                    ? 'bg-[#eff6ff] border-[#004f90]/50 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                    checked
                      ? 'bg-[#004f90] border-[#004f90] text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                </span>
                <span className="truncate">
                  {item}
                  {suffix}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const TimePickerRow = ({
  idPrefix,
  label,
  dateValue,
  onDateChange,
  hourValue,
  onHourChange,
  minuteValue,
  onMinuteChange,
  ampmValue,
  onAmpmChange,
  hourOptions,
  minuteOptions,
  hasError = false
}) => (
  <div
    className={`space-y-2.5 p-4 rounded-xl border ${
      hasError ? 'bg-red-50/40 border-red-200' : 'bg-slate-50/60 border-slate-200'
    }`}
  >
    <label
      htmlFor={`${idPrefix}-date`}
      className="text-xs font-medium text-slate-700 block"
    >
      {label} <span className="text-red-500">*</span>
    </label>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <input
        id={`${idPrefix}-date`}
        required
        type="date"
        value={dateValue}
        onChange={(e) => onDateChange(e.target.value)}
        className="w-full h-9.5 px-3 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg text-xs text-slate-900 tabular-nums outline-none"
      />

      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <select
            aria-label={`${label} hour`}
            value={hourValue}
            onChange={(e) => onHourChange(e.target.value)}
            className="w-full h-9.5 pl-2.5 pr-6 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg text-xs font-mono tabular-nums text-slate-900 outline-none appearance-none cursor-pointer"
          >
            {hourOptions.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <span className="text-xs font-semibold text-slate-400">:</span>

        <div className="relative flex-1">
          <select
            aria-label={`${label} minute`}
            value={minuteValue}
            onChange={(e) => onMinuteChange(e.target.value)}
            className="w-full h-9.5 pl-2.5 pr-6 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg text-xs font-mono tabular-nums text-slate-900 outline-none appearance-none cursor-pointer"
          >
            {minuteOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="relative w-16 shrink-0">
          <select
            aria-label={`${label} AM or PM`}
            value={ampmValue}
            onChange={(e) => onAmpmChange(e.target.value)}
            className="w-full h-9.5 pl-2.5 pr-5 bg-white border border-slate-200 focus:border-[#004f90] rounded-lg text-xs font-semibold text-[#004f90] outline-none appearance-none cursor-pointer"
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    </div>
  </div>
);

const TestSettingsForm = ({
  section = 'details',
  // General Info
  title,
  setTitle,
  subject,
  setSubject,
  duration,
  setDuration,
  customPassMark,
  setCustomPassMark,
  currentPassMark,
  totalMarks,
  status,
  setStatus,
  showResultsToStudents,
  setShowResultsToStudents,
  // Timings
  startDate,
  setStartDate,
  startHour,
  setStartHour,
  startMinute,
  setStartMinute,
  startAmpm,
  setStartAmpm,
  endDate,
  setEndDate,
  endHour,
  setEndHour,
  endMinute,
  setEndMinute,
  endAmpm,
  setEndAmpm,
  hourOptions,
  minuteOptions,
  scheduleError,
  // Cohorts & Category
  categoryMode,
  setCategoryMode,
  selectedDepts,
  toggleTargetDept,
  selectedYears,
  toggleTargetYear,
  selectedBatches,
  toggleTargetBatch,
  selectedCenters,
  toggleTargetCenter,
  deptList,
  batchList,
  centerList,
  // Instructions
  description,
  setDescription,
  instructions,
  setInstructions
}) => {
  if (section === 'audience') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Target Audience</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose which portal track and groups can take this assessment.
            </p>
          </div>

          <div className="inline-flex p-0.5 bg-slate-100 border border-slate-200 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setCategoryMode('college')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                categoryMode === 'college'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#004f90]" />
              <span>College</span>
            </button>
            <button
              type="button"
              onClick={() => setCategoryMode('institute')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                categoryMode === 'institute'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#d97706]" />
              <span>SDLC Institute</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 divide-y divide-slate-100">
          {categoryMode === 'college' ? (
            <>
              <MultiSelectGroup
                title="Skill courses & batches"
                helper="Restrict to specific college tracks or leave open to every active batch."
                allLabel="All batches"
                allValue="All Batches"
                options={batchList}
                selected={selectedBatches}
                onToggle={toggleTargetBatch}
                searchable
              />

              <div className="pt-6">
                <MultiSelectGroup
                  title="Departments"
                  helper="Select one or more engineering departments."
                  allLabel="All departments"
                  allValue="All Departments"
                  options={deptList}
                  selected={selectedDepts}
                  onToggle={toggleTargetDept}
                  searchable
                />
              </div>

              <div className="pt-6">
                <MultiSelectGroup
                  title="Academic years"
                  helper="Limit eligibility to specific academic years."
                  allLabel="All years"
                  allValue="All Years"
                  options={ACADEMIC_YEARS}
                  selected={selectedYears}
                  onToggle={toggleTargetYear}
                />
              </div>
            </>
          ) : (
            <>
              <MultiSelectGroup
                title="SDLC courses"
                helper="Choose which training tracks should receive this assessment."
                allLabel="All SDLC courses"
                allValue="All Batches"
                options={batchList}
                selected={selectedBatches}
                onToggle={toggleTargetBatch}
                searchable
              />

              <div className="pt-6">
                <MultiSelectGroup
                  title="Branch centers"
                  helper="Assign to specific district centers or all branches."
                  allLabel="All branches"
                  allValue="All Branches"
                  options={centerList}
                  selected={selectedCenters}
                  onToggle={toggleTargetCenter}
                  suffix=" Branch"
                />
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const passPercent = totalMarks > 0 ? Math.round((currentPassMark / totalMarks) * 100) : 40;

  return (
    <div className="space-y-5">
      {/* Metadata Card */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">Assessment details</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Basic title, subject, and guidelines candidates see before starting.
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="test-settings-title" className="text-xs font-medium text-slate-700 block">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="test-settings-title"
                required
                type="text"
                placeholder="e.g. Data Structures Mid-Term"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-10 px-3.5 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="test-settings-subject" className="text-xs font-medium text-slate-700 block">
                Subject / category <span className="text-red-500">*</span>
              </label>
              <input
                id="test-settings-subject"
                required
                type="text"
                placeholder="e.g. Computer Science"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full h-10 px-3.5 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="test-settings-description" className="text-xs font-medium text-slate-700 block">
                Description
              </label>
              <textarea
                id="test-settings-description"
                rows={3}
                placeholder="Brief summary of topics covered in this test..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-xs text-slate-900 placeholder:text-slate-400 outline-none resize-y leading-relaxed transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="test-settings-instructions" className="text-xs font-medium text-slate-700 block">
                Candidate instructions
              </label>
              <textarea
                id="test-settings-instructions"
                rows={3}
                placeholder="1. Do not switch tabs. 2. Ensure a stable internet connection..."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full p-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-xs text-slate-900 placeholder:text-slate-400 outline-none resize-y leading-relaxed transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rules & Schedule Card */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">Timing & grading rules</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Set duration, passing threshold, result visibility, and exam window.
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="test-settings-duration" className="text-xs font-medium text-slate-700 block">
                Duration (min) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="test-settings-duration"
                  required
                  type="number"
                  min="1"
                  placeholder="30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full h-10 pl-3.5 pr-9 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm font-medium tabular-nums text-slate-900 outline-none"
                />
                <Clock className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="test-settings-pass-mark" className="text-xs font-medium text-slate-700">
                  Pass mark
                </label>
                <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                  {passPercent}% of {totalMarks}
                </span>
              </div>
              <input
                id="test-settings-pass-mark"
                type="number"
                min="1"
                max={totalMarks || 999}
                placeholder={`${Math.ceil((totalMarks || 1) * 0.4)}`}
                value={customPassMark}
                onChange={(e) => setCustomPassMark(e.target.value)}
                className="w-full h-10 px-3.5 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm font-medium tabular-nums text-slate-900 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="test-settings-status" className="text-xs font-medium text-slate-700 block">
                Status
              </label>
              <div className="relative">
                <select
                  id="test-settings-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full h-10 pl-3.5 pr-8 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-xs font-medium text-slate-900 outline-none appearance-none cursor-pointer"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="ended">Ended</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="test-settings-result-visibility" className="text-xs font-medium text-slate-700 block">
                Student results
              </label>
              <div className="relative">
                <select
                  id="test-settings-result-visibility"
                  value={showResultsToStudents ? 'true' : 'false'}
                  onChange={(e) => setShowResultsToStudents(e.target.value === 'true')}
                  className="w-full h-10 pl-3.5 pr-8 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-xs font-medium text-slate-900 outline-none appearance-none cursor-pointer"
                >
                  <option value="true">Visible after submit</option>
                  <option value="false">Hidden until released</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
            <TimePickerRow
              idPrefix="test-settings-start"
              label="Opens at"
              dateValue={startDate}
              onDateChange={setStartDate}
              hourValue={startHour}
              onHourChange={setStartHour}
              minuteValue={startMinute}
              onMinuteChange={setStartMinute}
              ampmValue={startAmpm}
              onAmpmChange={setStartAmpm}
              hourOptions={hourOptions}
              minuteOptions={minuteOptions}
            />

            <TimePickerRow
              idPrefix="test-settings-end"
              label="Closes at"
              dateValue={endDate}
              onDateChange={setEndDate}
              hourValue={endHour}
              onHourChange={setEndHour}
              minuteValue={endMinute}
              onMinuteChange={setEndMinute}
              ampmValue={endAmpm}
              onAmpmChange={setEndAmpm}
              hourOptions={hourOptions}
              minuteOptions={minuteOptions}
              hasError={Boolean(scheduleError)}
            />
          </div>

          {scheduleError && (
            <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{scheduleError}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestSettingsForm;
