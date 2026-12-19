import React from 'react';
import {
  Upload,
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown
} from 'lucide-react';

const QuestionEditor = ({
  questions,
  totalMarks,
  collapsedMap,
  onToggleCollapse,
  onExpandAll,
  onCollapseAll,
  addQuestion,
  duplicateQuestion,
  moveQuestion,
  removeQuestion,
  updateQuestionField,
  onOpenBulkModal
}) => {
  const allCollapsed =
    questions.length > 0 && questions.every((_, idx) => Boolean(collapsedMap[idx]));

  const scrollToQuestion = (idx) => {
    if (collapsedMap[idx]) {
      onToggleCollapse(idx);
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(`studio-question-${idx}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="font-semibold text-slate-900 tabular-nums">
            {questions.length} {questions.length === 1 ? 'question' : 'questions'}
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-slate-600 tabular-nums">{totalMarks} total marks</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {questions.length > 1 && (
            <button
              type="button"
              onClick={allCollapsed ? onExpandAll : onCollapseAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium transition-colors cursor-pointer"
            >
              {allCollapsed ? (
                <>
                  <ChevronsUpDown className="w-3.5 h-3.5" />
                  <span>Expand all</span>
                </>
              ) : (
                <>
                  <ChevronsDownUp className="w-3.5 h-3.5" />
                  <span>Collapse all</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenBulkModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#004f90]" />
            <span>Import TXT / PDF</span>
          </button>

          <button
            type="button"
            onClick={addQuestion}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#004f90] hover:bg-[#003c6e] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add question</span>
          </button>
        </div>
      </div>

      {/* Quick Navigator Strip (shown when 3+ questions) */}
      {questions.length >= 3 && (
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] font-medium text-slate-500 shrink-0 pr-1">Jump to:</span>
          <div className="flex items-center gap-1.5">
            {questions.map((q, idx) => {
              const isValid =
                q.questionText?.trim() &&
                q.optionA?.trim() &&
                q.optionB?.trim() &&
                q[`option${q.correctAnswer}`]?.trim();
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToQuestion(idx)}
                  className={`w-7 h-7 rounded-md text-[11px] font-mono font-medium tabular-nums border transition-colors shrink-0 cursor-pointer ${
                    isValid
                      ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#004f90] hover:text-[#004f90]'
                      : 'bg-amber-50 border-amber-300 text-amber-800 hover:border-amber-400'
                  }`}
                  title={isValid ? `Question ${idx + 1}` : `Question ${idx + 1} (incomplete)`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-3">
        {questions.map((q, qIndex) => {
          const isCollapsed = Boolean(collapsedMap[qIndex]);
          const qMarks = Number(q.marks) > 0 ? Number(q.marks) : 1;
          const isComplete =
            q.questionText?.trim() &&
            q.optionA?.trim() &&
            q.optionB?.trim() &&
            q[`option${q.correctAnswer}`]?.trim();

          return (
            <div
              key={qIndex}
              id={`studio-question-${qIndex}`}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden transition-colors hover:border-slate-300"
            >
              {/* Header Row */}
              <div className="px-4 py-3 flex items-center justify-between gap-2 bg-slate-50/50 border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => onToggleCollapse(qIndex)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isCollapsed ? '' : 'rotate-90'
                    }`}
                  />
                  <span className="text-xs font-semibold font-mono text-slate-700 tabular-nums shrink-0">
                    Q{qIndex + 1}
                  </span>
                  {!isComplete && (
                    <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">
                      Incomplete
                    </span>
                  )}
                  {isCollapsed && (
                    <span className="text-xs text-slate-500 truncate">
                      {q.questionText?.trim() || 'Untitled question'}
                    </span>
                  )}
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  {isCollapsed && (
                    <span className="hidden sm:inline-block text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded mr-1 font-mono">
                      Key: {q.correctAnswer}
                    </span>
                  )}

                  <label className="hidden sm:flex items-center gap-1.5 mr-2 text-[11px] text-slate-500">
                    <span>Marks</span>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={q.marks ?? 1}
                      onChange={(e) => {
                        const raw = e.target.value;
                        updateQuestionField(qIndex, 'marks', raw === '' ? '' : Math.max(1, Number(raw)));
                      }}
                      className="w-12 h-7 px-1.5 bg-white border border-slate-200 focus:border-[#004f90] rounded-md text-xs font-medium text-slate-900 text-center tabular-nums outline-none"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => moveQuestion(qIndex, -1)}
                    disabled={qIndex === 0}
                    className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                    title="Move up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveQuestion(qIndex, 1)}
                    disabled={qIndex === questions.length - 1}
                    className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                    title="Move down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateQuestion(qIndex)}
                    className="p-1.5 rounded-md text-slate-400 hover:text-[#004f90] hover:bg-[#eff6ff] transition-colors cursor-pointer"
                    title="Duplicate question"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIndex)}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete question"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Body */}
              {!isCollapsed && (
                <div className="p-5 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={`question-statement-${qIndex}`}
                        className="text-xs font-medium text-slate-700"
                      >
                        Question text <span className="text-red-500">*</span>
                      </label>
                      <label className="flex sm:hidden items-center gap-1.5 text-[11px] text-slate-500">
                        <span>Marks</span>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={q.marks ?? 1}
                          onChange={(e) => {
                            const raw = e.target.value;
                            updateQuestionField(qIndex, 'marks', raw === '' ? '' : Math.max(1, Number(raw)));
                          }}
                          className="w-12 h-7 px-1.5 bg-white border border-slate-200 focus:border-[#004f90] rounded-md text-xs font-medium text-slate-900 text-center tabular-nums outline-none"
                        />
                      </label>
                    </div>
                    <textarea
                      id={`question-statement-${qIndex}`}
                      rows={2}
                      placeholder={`Write question ${qIndex + 1}...`}
                      value={q.questionText}
                      onChange={(e) => updateQuestionField(qIndex, 'questionText', e.target.value)}
                      className="w-full p-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-[#004f90] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none resize-y min-h-[72px] leading-relaxed transition-colors"
                    />
                  </div>

                  {/* Single clean radio button per option */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        Options <span className="text-slate-400 font-normal">(select the correct answer)</span>
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {qMarks} {qMarks === 1 ? 'mark' : 'marks'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {['A', 'B', 'C', 'D'].map((optLabel) => {
                        const fieldName = `option${optLabel}`;
                        const isCorrect = q.correctAnswer === optLabel;
                        const isRequired = optLabel === 'A' || optLabel === 'B';

                        return (
                          <div
                            key={optLabel}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition-colors ${
                              isCorrect
                                ? 'bg-emerald-50/60 border-emerald-300'
                                : 'bg-white border-slate-200 focus-within:border-[#004f90]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => updateQuestionField(qIndex, 'correctAnswer', optLabel)}
                              aria-label={`Mark option ${optLabel} as correct for question ${qIndex + 1}`}
                              aria-pressed={isCorrect}
                              className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                isCorrect
                                  ? 'border-emerald-600 bg-emerald-600'
                                  : 'border-slate-300 bg-white hover:border-emerald-500'
                              }`}
                            >
                              {isCorrect && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </button>

                            <span
                              className={`text-xs font-mono font-semibold w-4 shrink-0 ${
                                isCorrect ? 'text-emerald-700' : 'text-slate-500'
                              }`}
                            >
                              {optLabel}
                            </span>

                            <input
                              type="text"
                              placeholder={`Option ${optLabel}${isRequired ? ' (required)' : ' (optional)'}`}
                              value={q[fieldName]}
                              onChange={(e) => updateQuestionField(qIndex, fieldName, e.target.value)}
                              className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                            />

                            {isCorrect && (
                              <span className="text-[11px] font-medium text-emerald-700 shrink-0 hidden sm:inline">
                                Correct
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Add Button */}
      <button
        type="button"
        onClick={addQuestion}
        className="w-full py-3 bg-white hover:bg-slate-50 text-[#004f90] border border-dashed border-slate-300 hover:border-[#004f90] rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
      >
        <Plus className="w-4 h-4" />
        <span>Add another question</span>
      </button>
    </div>
  );
};

export default QuestionEditor;
