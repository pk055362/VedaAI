'use client';

import { Trash2 } from 'lucide-react';
import { UseFormRegister, FieldErrors } from 'react-hook-form';

const QUESTION_TYPES = [
  'Multiple Choice Questions',
  'Short Questions',
  'Long Questions',
  'Numerical Problems',
  'Diagram/Graph-Based Questions',
];

interface FormValues {
  questionConfigs: {
    type: string;
    count: number;
    marks: number;
  }[];
}

interface Props {
  index: number;
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
  onRemove: () => void;
  canRemove: boolean;
}

export default function QuestionConfigRow({
  index,
  register,
  errors,
  onRemove,
  canRemove,
}: Props) {
  const configErrors = errors.questionConfigs?.[index];

  return (
    <div className="grid grid-cols-[1fr_80px_80px_36px] gap-2 items-start">
      {/* Type */}
      <div>
        <select
          {...register(`questionConfigs.${index}.type`)}
          className={`w-full text-sm bg-white border rounded-lg px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            configErrors?.type ? 'border-red-400' : 'border-slate-200'
          }`}
        >
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {configErrors?.type && (
          <p className="text-xs text-red-500 mt-1">{configErrors.type.message}</p>
        )}
      </div>

      {/* Count */}
      <div>
        <input
          type="number"
          min={1}
          max={50}
          placeholder="Qty"
          {...register(`questionConfigs.${index}.count`, {
            valueAsNumber: true,
          })}
          className={`w-full text-sm bg-white border rounded-lg px-3 py-2.5 text-slate-700 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            configErrors?.count ? 'border-red-400' : 'border-slate-200'
          }`}
        />
        {configErrors?.count && (
          <p className="text-xs text-red-500 mt-1">{configErrors.count.message}</p>
        )}
      </div>

      {/* Marks */}
      <div>
        <input
          type="number"
          min={1}
          max={100}
          placeholder="Marks"
          {...register(`questionConfigs.${index}.marks`, {
            valueAsNumber: true,
          })}
          className={`w-full text-sm bg-white border rounded-lg px-3 py-2.5 text-slate-700 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            configErrors?.marks ? 'border-red-400' : 'border-slate-200'
          }`}
        />
        {configErrors?.marks && (
          <p className="text-xs text-red-500 mt-1">{configErrors.marks.message}</p>
        )}
      </div>

      {/* Remove */}
      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        className="w-9 h-[42px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
