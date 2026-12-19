import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';

const BulkQuestionImportModal = ({
  isOpen,
  onClose,
  handleFileUpload,
  parsedQuestions,
  handleRemovePreviewQuestion,
  handleSetPreviewCorrectAnswer,
  handleBulkImportSubmit
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const isQuestionValid = (pq) => {
    const hasText = Boolean(pq.questionText && pq.questionText.trim().length > 0);
    const optA = pq.options?.find((o) => o.label === 'A')?.text?.trim();
    const optB = pq.options?.find((o) => o.label === 'B')?.text?.trim();
    return Boolean(hasText && optA && optB);
  };

  const validCount = parsedQuestions.filter(isQuestionValid).length;
  const incompleteCount = parsedQuestions.length - validCount;

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileUpload({ target: { files: [file] } });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative bg-white rounded-xl max-w-3xl w-full shadow-xl border border-slate-200 text-left max-h-[88vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Import questions</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload a plain text (.txt) or PDF (.pdf) question paper to extract MCQs.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close import dialog"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5 flex-1 overflow-y-auto">
              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border border-dashed rounded-xl p-6 text-center transition-colors ${
                  isDragging
                    ? 'border-[#004f90] bg-[#eff6ff]'
                    : 'border-slate-300 bg-slate-50/60 hover:border-[#004f90]/60'
                }`}
              >
                <input
                  type="file"
                  accept=".txt,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="bulk-file-input"
                />
                <label htmlFor="bulk-file-input" className="cursor-pointer block space-y-2">
                  <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center mx-auto">
                    <Upload className="w-4 h-4 text-[#004f90]" />
                  </div>
                  <div className="text-xs">
                    <span className="font-semibold text-[#004f90]">Choose a file</span>
                    <span className="text-slate-500"> or drop it here</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Supported formats: .txt and .pdf
                  </p>
                </label>
              </div>

              {/* Preview List */}
              {parsedQuestions.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 tabular-nums">
                      Preview ({parsedQuestions.length} extracted)
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {validCount} valid
                      </span>
                      {incompleteCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium tabular-nums">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {incompleteCount} incomplete (will skip)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2.5 border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                    {parsedQuestions.map((pq, pIndex) => {
                      const valid = isQuestionValid(pq);
                      return (
                        <div
                          key={pIndex}
                          className={`bg-white p-3.5 rounded-lg border space-y-2.5 ${
                            valid ? 'border-slate-200' : 'border-amber-300 bg-amber-50/20'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-semibold text-slate-700 text-xs tabular-nums">
                                Q{pIndex + 1}
                              </span>
                              {!valid && (
                                <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                                  Missing text or Option A/B
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemovePreviewQuestion(pIndex)}
                              className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1 rounded-md transition-colors cursor-pointer"
                              title="Remove question"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-xs font-medium text-slate-900 leading-relaxed">
                            {pq.questionText || '(Empty question text)'}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {pq.options.map((o) => {
                              const isKey = o.label === pq.correctAnswer;
                              return (
                                <button
                                  type="button"
                                  key={o.label}
                                  onClick={() => handleSetPreviewCorrectAnswer(pIndex, o.label)}
                                  className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md border text-[11px] transition-colors cursor-pointer ${
                                    isKey
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium'
                                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white'
                                  }`}
                                >
                                  <span
                                    className={`w-4 h-4 rounded-full text-[10px] font-mono font-semibold flex items-center justify-center shrink-0 ${
                                      isKey
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-slate-200 text-slate-600'
                                    }`}
                                  >
                                    {o.label}
                                  </span>
                                  <span className="truncate">{o.text || `(Empty ${o.label})`}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkImportSubmit}
                disabled={validCount === 0}
                className="px-4 py-2 bg-[#004f90] hover:bg-[#003c6e] disabled:opacity-45 disabled:pointer-events-none text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums"
              >
                Import {validCount} {validCount === 1 ? 'question' : 'questions'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BulkQuestionImportModal;
