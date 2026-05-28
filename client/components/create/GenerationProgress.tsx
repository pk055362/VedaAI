'use client';

import { useEffect } from 'react';
import { Loader2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { GenerationState } from '@/types';

interface Props {
  state: GenerationState;
  onDismissError: () => void;
}

export default function GenerationProgress({ state, onDismissError }: Props) {
  if (state.status === 'idle') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          {state.status === 'generating' && (
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-blue-600 animate-pulse" />
            </div>
          )}
          {state.status === 'completed' && (
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
          )}
          {state.status === 'failed' && (
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-center text-lg font-semibold text-slate-900 mb-2">
          {state.status === 'generating' && 'Generating Assessment...'}
          {state.status === 'completed' && 'Assessment Ready!'}
          {state.status === 'failed' && 'Generation Failed'}
        </h3>

        {/* Message */}
        <p className="text-center text-sm text-slate-500 mb-6">
          {state.status === 'generating' && state.message}
          {state.status === 'completed' && 'Redirecting to your paper...'}
          {state.status === 'failed' &&
            (state.error || 'Something went wrong. Please try again.')}
        </p>

        {/* Progress bar */}
        {state.status === 'generating' && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-slate-400">Processing</span>
              <span className="text-xs font-medium text-blue-600">
                {state.progress}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${state.progress}%` }}
              />
            </div>
          </div>
        )}

        {state.status === 'generating' && (
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>This usually takes 15–30 seconds</span>
          </div>
        )}

        {state.status === 'failed' && (
          <button
            onClick={onDismissError}
            className="w-full mt-2 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}
