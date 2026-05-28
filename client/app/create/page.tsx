import AssignmentForm from '@/components/create/AssignmentForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Create Assignment — VedaAI',
};

export default function CreatePage() {
  return (
    <div className="p-6 md:p-8 pt-16 md:pt-8 max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="mb-7">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Create Assignment</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload your study material and configure the question paper structure.
        </p>
      </div>

      <AssignmentForm />
    </div>
  );
}
