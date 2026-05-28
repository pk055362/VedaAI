'use client';

import { useEffect, useCallback, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Plus, Sparkles, Hash, Star } from 'lucide-react';
import toast from 'react-hot-toast';

import FileUpload from './FileUpload';
import QuestionConfigRow from './QuestionConfigRow';
import GenerationProgress from './GenerationProgress';
import { useStore } from '@/store/useStore';
import api from '@/lib/api';
import { getSocket, joinAssignmentRoom, leaveAssignmentRoom } from '@/lib/socket';
import { CreateAssignmentResponse } from '@/types';

// ── Zod Schema ────────────────────────────────────────────────────────────────

const QuestionConfigSchema = z.object({
  type: z.string().min(1, 'Type is required'),
  count: z
    .number({ invalid_type_error: 'Enter a number' })
    .int()
    .positive('Must be ≥ 1'),
  marks: z
    .number({ invalid_type_error: 'Enter a number' })
    .int()
    .positive('Must be ≥ 1'),
});

const FormSchema = z.object({
  dueDate: z.string().min(1, 'Due date is required'),
  questionConfigs: z
    .array(QuestionConfigSchema)
    .min(1, 'Add at least one question type'),
  additionalInstructions: z.string().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

// ── Component ─────────────────────────────────────────────────────────────────

export default function AssignmentForm() {
  const router = useRouter();
  const { generation, setGeneration, resetGeneration, setCurrentAssignmentId, setExtractedPreview } =
    useStore();

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      dueDate: '',
      questionConfigs: [
        { type: 'Multiple Choice Questions', count: 4, marks: 1 },
      ],
      additionalInstructions: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questionConfigs',
  });

  const questionConfigs = watch('questionConfigs');
  const totalQuestions = questionConfigs.reduce(
    (s, c) => s + (Number(c.count) || 0),
    0
  );
  const totalMarks = questionConfigs.reduce(
    (s, c) => s + (Number(c.count) || 0) * (Number(c.marks) || 0),
    0
  );

  // ── File state (managed outside RHF for simplicity) ──────────────────────
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>('');

  // ── Socket listeners ───────────────────────────────────────────────────────
  const setupSocketListeners = useCallback(
    (assignmentId: string) => {
      const socket = getSocket();

      const onProgress = ({
        progress,
        message,
      }: {
        progress: number;
        message: string;
      }) => {
        setGeneration({ progress, message });
      };

      const onCompleted = ({ paperId }: { paperId: string }) => {
        setGeneration({ status: 'completed', progress: 100, paperId });
        leaveAssignmentRoom(assignmentId);
        setTimeout(() => {
          router.push(`/paper/${paperId}`);
        }, 800);
      };

      const onFailed = ({ error }: { error: string }) => {
        setGeneration({ status: 'failed', error });
        leaveAssignmentRoom(assignmentId);
      };

      socket.on('generation:progress', onProgress);
      socket.on('generation:completed', onCompleted);
      socket.on('generation:failed', onFailed);

      return () => {
        socket.off('generation:progress', onProgress);
        socket.off('generation:completed', onCompleted);
        socket.off('generation:failed', onFailed);
      };
    },
    [router, setGeneration]
  );

  useEffect(() => {
    return () => {
      resetGeneration();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = async (data: FormValues) => {
    if (!selectedFile) {
      setFileError('Please upload a study material file');
      toast.error('Please upload a study material file');
      return;
    }
    setFileError('');

    const formData = new FormData();
    formData.append('referenceFile', selectedFile);
    formData.append('dueDate', data.dueDate);
    formData.append('questionConfigs', JSON.stringify(data.questionConfigs));
    formData.append(
      'additionalInstructions',
      data.additionalInstructions || ''
    );

    resetGeneration();
    setGeneration({ status: 'generating', progress: 0, message: 'Uploading file...' });

    try {
      const res = await api.post<CreateAssignmentResponse>(
        '/assignments',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      const { assignmentId, extractedPreview } = res.data;

      setCurrentAssignmentId(assignmentId);
      setExtractedPreview(extractedPreview || '');
      setGeneration({ progress: 10, message: 'File processed. Starting AI generation...' });

      joinAssignmentRoom(assignmentId);
      setupSocketListeners(assignmentId);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to create assignment';
      setGeneration({ status: 'failed', error: message });
      toast.error(message);
    }
  };

  const handleDismissError = () => {
    resetGeneration();
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <GenerationProgress
        state={generation}
        onDismissError={handleDismissError}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Upload Material */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Upload Study Material
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Questions will be generated from this file
            </p>
          </div>
          <FileUpload
            onFileSelect={(file) => {
              setSelectedFile(file);
              if (file) setFileError('');
            }}
            selectedFile={selectedFile}
            error={fileError || undefined}
          />
        </div>

        {/* Due Date */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Due Date
          </h2>
          <div>
            <input
              type="date"
              {...register('dueDate')}
              min={new Date().toISOString().split('T')[0]}
              className={`w-full sm:w-64 text-sm bg-white border rounded-xl px-4 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                errors.dueDate ? 'border-red-400' : 'border-slate-200'
              }`}
            />
            {errors.dueDate && (
              <p className="mt-1.5 text-xs text-red-600">
                {errors.dueDate.message}
              </p>
            )}
          </div>
        </div>

        {/* Question Configuration */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Question Configuration
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Configure the types and structure of questions
              </p>
            </div>
          </div>

          {/* Column Headers */}
          <div className="grid grid-cols-[1fr_80px_80px_36px] gap-2 mb-2.5 px-0.5">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Question Type
            </span>
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide text-center">
              Count
            </span>
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide text-center">
              Marks
            </span>
            <span />
          </div>

          {/* Rows */}
          <div className="space-y-2.5">
            {fields.map((field, index) => (
              <QuestionConfigRow
                key={field.id}
                index={index}
                register={register as never}
                errors={errors as never}
                onRemove={() => remove(index)}
                canRemove={fields.length > 1}
              />
            ))}
          </div>

          {errors.questionConfigs && !Array.isArray(errors.questionConfigs) && (
            <p className="mt-2 text-xs text-red-600">
              {(errors.questionConfigs as { message?: string }).message}
            </p>
          )}

          <button
            type="button"
            onClick={() =>
              append({ type: 'Short Questions', count: 3, marks: 2 })
            }
            className="mt-4 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Question Type
          </button>

          {/* Auto-calculated Totals */}
          <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
              <div className="w-8 h-8 bg-white rounded-lg border border-slate-200 flex items-center justify-center">
                <Hash className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Questions</p>
                <p className="text-xl font-bold text-slate-900 leading-none mt-0.5">
                  {totalQuestions}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
              <div className="w-8 h-8 bg-white rounded-lg border border-slate-200 flex items-center justify-center">
                <Star className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Marks</p>
                <p className="text-xl font-bold text-slate-900 leading-none mt-0.5">
                  {totalMarks}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Instructions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-1.5">
            Additional Instructions
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            Guide the AI on question style, focus areas, or difficulty.
          </p>
          <textarea
            {...register('additionalInstructions')}
            rows={3}
            placeholder='e.g. "Generate analytical and application-based questions. Focus on Chapter 3 and 4."'
            className="w-full text-sm bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end pb-6">
          <button
            type="submit"
            disabled={isSubmitting || generation.status === 'generating'}
            className="inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm px-7 py-3 rounded-xl transition-colors shadow-sm shadow-blue-200"
          >
            <Sparkles className="w-4 h-4" />
            Generate Assessment
          </button>
        </div>
      </form>
    </>
  );
}
