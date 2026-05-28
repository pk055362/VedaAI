'use client';

import { useCallback, useState } from 'react';
import { UploadCloud, FileText, X, CheckCircle } from 'lucide-react';

interface Props {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  error?: string;
}

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
];

const ACCEPTED_LABELS = ['PDF', 'DOCX', 'TXT'];

export default function FileUpload({ onFileSelect, selectedFile, error }: Props) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        return;
      }
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Study Material <span className="text-red-500">*</span>
      </label>

      {selectedFile ? (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">
              {selectedFile.name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {formatSize(selectedFile.size)}
            </p>
          </div>
          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
          <button
            type="button"
            onClick={() => onFileSelect(null as unknown as File)}
            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-slate-200 transition-colors shrink-0"
          >
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-150 ${
            isDragging
              ? 'border-blue-400 bg-blue-50'
              : error
                ? 'border-red-300 bg-red-50'
                : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/30'
          }`}
        >
          <input
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            onChange={handleChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />

          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isDragging ? 'bg-blue-100' : 'bg-white border border-slate-200'
            }`}
          >
            <UploadCloud
              className={`w-6 h-6 ${isDragging ? 'text-blue-600' : 'text-slate-400'}`}
            />
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-slate-700">
              {isDragging ? 'Drop your file here' : 'Drag & drop or click to upload'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {ACCEPTED_LABELS.join(', ')} up to 10 MB
            </p>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-1.5 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
