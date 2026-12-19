import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const QuestionCard = ({ question, selectedOption, onSelectOption, questionNumber, totalQuestions }) => {
  if (!question) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
        <span className="text-xs font-semibold text-slate-600 tabular-nums">
          Question {questionNumber} of {totalQuestions || question.total || questionNumber}
        </span>
        <span className="text-[11px] bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-0.5 rounded-md font-semibold tabular-nums">
          {question.marks || 1} Mark{question.marks > 1 ? 's' : ''}
        </span>
      </div>

      {/* Question Text */}
      <div className="text-base md:text-lg font-medium text-slate-900 mb-7 leading-relaxed">
        {question.questionText}
      </div>

      {/* MCQ Options */}
      <div className="grid grid-cols-1 gap-3">
        {question.options.map((opt) => {
          const isSelected = selectedOption === opt.label;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => onSelectOption(opt.label)}
              className={`flex items-center justify-between text-left p-4 rounded-lg transition-all duration-150 border cursor-pointer ${
                isSelected
                  ? 'bg-[#eff6ff] border-[#004f90] text-slate-900 ring-1 ring-[#004f90]/20'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center space-x-3.5 pr-4">
                <span className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-semibold font-mono shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-[#004f90] text-white'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}>
                  {opt.label}
                </span>
                <span className="text-sm font-medium leading-normal text-slate-800">{opt.text}</span>
              </div>

              {isSelected && (
                <CheckCircle2 className="h-5 w-5 text-[#004f90] shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuestionCard;
