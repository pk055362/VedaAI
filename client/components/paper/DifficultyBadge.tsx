'use client';

interface Props {
  difficulty: 'easy' | 'medium' | 'hard';
}

const config = {
  easy: {
    label: 'Easy',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  medium: {
    label: 'Medium',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  hard: {
    label: 'Hard',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
};

export default function DifficultyBadge({ difficulty }: Props) {
  const { label, className } = config[difficulty] || config.medium;
  return (
    <span
      className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full border ${className}`}
    >
      {label}
    </span>
  );
}
