'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FilePlus, RefreshCw } from 'lucide-react';
import EmptyState from '@/components/dashboard/EmptyState';
import AssignmentCard from '@/components/dashboard/AssignmentCard';
import { useStore } from '@/store/useStore';
import api from '@/lib/api';
import { Assignment } from '@/types';

export default function DashboardPage() {
  const { assignments, setAssignments } = useStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paperIds, setPaperIds] = useState<Record<string, string>>({});

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<{ success: boolean; assignments: Assignment[] }>(
        '/assignments'
      );
      const data = res.data.assignments;
      setAssignments(data);

      // Fetch paper IDs for completed assignments
      const completedIds = data
        .filter((a) => a.status === 'completed')
        .map((a) => a._id);

      const ids: Record<string, string> = {};
      await Promise.all(
        completedIds.map(async (id) => {
          try {
            const r = await api.get<{
              success: boolean;
              paper: { _id: string };
            }>(`/papers/assignment/${id}`);
            ids[id] = r.data.paper._id;
          } catch {
            // paper may not exist yet
          }
        })
      );
      setPaperIds(ids);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-6 md:p-8 pt-16 md:pt-8">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage and view your generated assessments
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAssignments}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <FilePlus className="w-4 h-4" />
            Create Assignment
          </Link>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse"
            >
              <div className="flex gap-3 mb-4">
                <div className="w-9 h-9 bg-slate-100 rounded-lg" />
                <div className="flex-1">
                  <div className="h-3.5 bg-slate-100 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
              <div className="h-3 bg-slate-100 rounded w-2/3 mb-2" />
              <div className="h-8 bg-slate-100 rounded-lg mt-4" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-500 text-sm mb-4">{error}</p>
          <button
            onClick={fetchAssignments}
            className="text-sm text-blue-600 hover:underline"
          >
            Retry
          </button>
        </div>
      ) : assignments.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignments.map((assignment) => (
            <AssignmentCard
              key={assignment._id}
              assignment={assignment}
              paperId={paperIds[assignment._id]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
