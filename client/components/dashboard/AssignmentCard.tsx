'use client';

import Link from 'next/link';
import { FileText, Calendar, CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { Assignment } from '@/types';

interface Props {
  assignment: Assignment;
  paperId?: string;
}

const statusConfig = {
  pending: {
    label: 'Queued',
    icon: Clock,
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  processing: {
    label: 'Generating',
    icon: Loader2,
    className: 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle,
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  failed: {
    label: 'Failed',
    icon: AlertCircle,
    className: 'bg-red-50 text-red-700 border-red-200',
  },
};

export default function AssignmentCard({ assignment, paperId }: Props) {
  const status = statusConfig[assignment.status];
  const StatusIcon = status.icon;
  const totalQuestions = assignment.questionConfigs.reduce(
    (s, c) => s + c.count,
    0
  );
  const totalMarks = assignment.questionConfigs.reduce(
    (s, c) => s + c.count * c.marks,
    0
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:border-slate-300 hover:shadow-sm transition-all duration-150">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">
              {assignment.originalFileName}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {assignment.questionConfigs.length} question type
              {assignment.questionConfigs.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border shrink-0 ${status.className}`}
        >
          <StatusIcon className="w-3 h-3" />
          {status.label}
        </span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          {totalQuestions} questions
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          {totalMarks} marks
        </span>
        <span className="flex items-center gap-1.5 ml-auto">
          <Calendar className="w-3 h-3" />
          {new Date(assignment.dueDate).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      </div>

      {/* Action */}
      {assignment.status === 'completed' && paperId && (
        <Link
          href={`/paper/${paperId}`}
          className="block w-full text-center text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 py-2 rounded-lg transition-colors"
        >
          View Paper →
        </Link>
      )}
      {assignment.status === 'failed' && (
        <p className="text-xs text-red-500 text-center">
          Generation failed. Please try again.
        </p>
      )}
    </div>
  );
}
