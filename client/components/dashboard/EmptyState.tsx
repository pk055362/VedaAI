'use client';

import Link from 'next/link';
import { FilePlus } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      {/* Illustration */}
      <div className="relative mb-8">
        <div className="w-28 h-28 bg-slate-100 rounded-2xl flex items-center justify-center">
          <svg
            width="56"
            height="56"
            viewBox="0 0 56 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="8" y="4" width="32" height="40" rx="4" fill="#e2e8f0" />
            <rect x="10" y="6" width="28" height="36" rx="3" fill="white" stroke="#cbd5e1" strokeWidth="1" />
            <line x1="16" y1="14" x2="32" y2="14" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
            <line x1="16" y1="20" x2="30" y2="20" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
            <line x1="16" y1="26" x2="28" y2="26" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
            {/* X overlay */}
            <circle cx="40" cy="40" r="12" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.5" />
            <line x1="35" y1="35" x2="45" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
            <line x1="45" y1="35" x2="35" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <h3 className="text-xl font-semibold text-slate-800 mb-2">
        No assignments yet
      </h3>
      <p className="text-sm text-slate-500 max-w-xs mb-8 leading-relaxed">
        Upload your study material and let AI generate a professional question
        paper in seconds.
      </p>

      <Link
        href="/create"
        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors duration-150 shadow-sm"
      >
        <FilePlus className="w-4 h-4" />
        Create Your First Assignment
      </Link>
    </div>
  );
}
