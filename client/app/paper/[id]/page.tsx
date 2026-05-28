'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import ExamPaper from '@/components/paper/ExamPaper';
import { useStore } from '@/store/useStore';
import api from '@/lib/api';
import { GeneratedPaper } from '@/types';

export default function PaperPage() {
  const params = useParams();
  const router = useRouter();
  const { extractedPreview } = useStore();
  const [paper, setPaper] = useState<GeneratedPaper | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const id = params.id as string;

  useEffect(() => {
    const fetchPaper = async () => {
      try {
        setLoading(true);
        const res = await api.get<{ success: boolean; paper: GeneratedPaper }>(
          `/papers/${id}`
        );
        setPaper(res.data.paper);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load paper'
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPaper();
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 md:p-8 pt-16 md:pt-8 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-40" />
          <div className="bg-white rounded-2xl border border-slate-200 h-96" />
        </div>
      </div>
    );
  }

  if (error || !paper) {
    return (
      <div className="p-6 md:p-8 pt-16 md:pt-8 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6 text-red-500" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          Paper not found
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          {error || 'This paper may have been deleted or does not exist.'}
        </p>
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 pt-16 md:pt-8">
      {/* Back link */}
      <div className="max-w-4xl mx-auto mb-6 no-print">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <ExamPaper paper={paper} extractedPreview={extractedPreview || undefined} />
    </div>
  );
}
