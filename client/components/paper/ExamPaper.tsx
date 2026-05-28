'use client';

import { useRef } from 'react';
import { Printer, Download } from 'lucide-react';
import DifficultyBadge from './DifficultyBadge';
import { GeneratedPaper } from '@/types';

interface Props {
  paper: GeneratedPaper;
  extractedPreview?: string;
}

export default function ExamPaper({ paper, extractedPreview }: Props) {
  const printRef = useRef<HTMLDivElement>(null);
  const { generatedContent } = paper;

  const handlePrint = () => {
    window.print();
  };

  const createdAt = new Date(paper.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="max-w-4xl mx-auto">
      {/* Action Bar */}
      <div className="no-print flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Generated Paper</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ready to print or download
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Extracted Content Preview */}
      {extractedPreview && (
        <div className="no-print mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">
            Extracted Content Preview
          </p>
          <p className="text-xs text-amber-800 leading-relaxed line-clamp-3 font-mono">
            {extractedPreview}
          </p>
        </div>
      )}

      {/* ─── EXAM PAPER ────────────────────────────────────────────────────── */}
      <div
        ref={printRef}
        className="print-paper bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
      >
        {/* Paper Header */}
        <div className="border-b border-slate-200 px-10 py-8 text-center">
          <h1 className="text-xl font-bold text-slate-900 tracking-wide">
            Delhi Public School
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {generatedContent.title}
          </p>

          {/* Time + Marks Row */}
          <div className="mt-4 inline-grid grid-cols-2 divide-x divide-slate-300 border border-slate-300 rounded-lg overflow-hidden text-sm">
            <div className="px-6 py-2.5 bg-slate-50">
              <span className="text-slate-500 text-xs uppercase tracking-wide block">
                Time Allowed
              </span>
              <span className="font-semibold text-slate-800">
                {generatedContent.duration}
              </span>
            </div>
            <div className="px-6 py-2.5 bg-slate-50">
              <span className="text-slate-500 text-xs uppercase tracking-wide block">
                Maximum Marks
              </span>
              <span className="font-semibold text-slate-800">
                {generatedContent.totalMarks}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-3">Date: {createdAt}</p>
        </div>

        <div className="px-10 py-8 space-y-8">
          {/* Student Info */}
          <div className="border border-slate-200 rounded-xl p-5">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {[
                ['Name', ''],
                ['Roll Number', ''],
                ['Section', ''],
                ['Date', ''],
              ].map(([label]) => (
                <div key={label} className="flex items-end gap-2">
                  <span className="text-sm font-medium text-slate-700 shrink-0 w-28">
                    {label}:
                  </span>
                  <span className="flex-1 border-b border-slate-400 h-6 min-w-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          {generatedContent.instructions.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-3">
                General Instructions
              </h3>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <ol className="space-y-1.5 list-none">
                  {generatedContent.instructions.map((inst, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-slate-700">
                      <span className="shrink-0 font-medium text-slate-500">
                        {i + 1}.
                      </span>
                      <span>{inst}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {/* Sections */}
          {generatedContent.sections.map((section, sIdx) => (
            <div key={sIdx}>
              {/* Section Header */}
              <div className="border-b-2 border-slate-800 pb-2 mb-5">
                <h2 className="text-base font-bold text-slate-900">
                  {section.title}
                </h2>
                {section.instruction && (
                  <p className="text-sm text-slate-600 mt-0.5 italic">
                    {section.instruction}
                  </p>
                )}
              </div>

              {/* Questions */}
              <div className="space-y-5">
                {section.questions.map((question, qIdx) => (
                  <div
                    key={qIdx}
                    className="group"
                  >
                    {/* Question Row */}
                    <div className="flex gap-3">
                      {/* Number */}
                      <span className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 mt-0.5">
                        {question.questionNumber}
                      </span>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        {/* Question text + badges */}
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm text-slate-800 leading-relaxed">
                            {question.question}
                          </p>
                          <div className="flex items-center gap-2 shrink-0 mt-0.5">
                            <DifficultyBadge difficulty={question.difficulty} />
                            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                              [{question.marks} Mark{question.marks !== 1 ? 's' : ''}]
                            </span>
                          </div>
                        </div>

                        {/* MCQ Options */}
                        {question.options && question.options.length > 0 && (
                          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
                            {question.options.map((opt, oIdx) => (
                              <div
                                key={oIdx}
                                className="flex items-start gap-2"
                              >
                                <div className="w-5 h-5 rounded border border-slate-300 shrink-0 mt-0.5" />
                                <span className="text-sm text-slate-700">
                                  {opt}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Answer lines for non-MCQ */}
                        {(!question.options || question.options.length === 0) && (
                          <div className="mt-3 space-y-2">
                            {Array.from({ length: question.marks > 2 ? 4 : 2 }).map(
                              (_, i) => (
                                <div
                                  key={i}
                                  className="border-b border-dashed border-slate-300 h-6"
                                />
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Footer */}
          <div className="border-t border-slate-200 pt-5 text-center">
            <p className="text-xs text-slate-400">
              — End of Question Paper —
            </p>
            <p className="text-xs text-slate-300 mt-1">
              Generated by VedaAI · {createdAt}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
