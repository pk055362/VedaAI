import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Assignment } from '../models/Assignment';
import { extractTextFromFile } from '../services/fileService';
import { assessmentQueue } from '../lib/queue';
import { createError } from '../middleware/errorHandler';

const QuestionConfigSchema = z.object({
  type: z.string().min(1, 'Question type is required'),
  count: z.number().int().positive('Count must be a positive integer'),
  marks: z.number().int().positive('Marks must be a positive integer'),
});

export async function createAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      throw createError('Study material file is required', 400);
    }

    const { dueDate, questionConfigs: rawConfigs, additionalInstructions } = req.body;

    if (!dueDate) {
      throw createError('Due date is required', 400);
    }

    if (!rawConfigs) {
      throw createError('Question configuration is required', 400);
    }

    let questionConfigs: z.infer<typeof QuestionConfigSchema>[];
    try {
      const parsed = JSON.parse(rawConfigs);
      const result = z.array(QuestionConfigSchema).safeParse(parsed);
      if (!result.success) {
        throw new Error(result.error.errors[0].message);
      }
      questionConfigs = result.data;
    } catch (err) {
      throw createError(
        err instanceof Error ? err.message : 'Invalid question configuration',
        400
      );
    }

    if (questionConfigs.length === 0) {
      throw createError('At least one question type is required', 400);
    }

    const totalQuestions = questionConfigs.reduce((s, c) => s + c.count, 0);
    if (totalQuestions < 1) {
      throw createError('Total questions must be at least 1', 400);
    }

    let extractedText: string;
    try {
      extractedText = await extractTextFromFile(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      );
    } catch (err) {
      throw createError(
        err instanceof Error ? err.message : 'Failed to process uploaded file',
        400
      );
    }

    const assignment = await Assignment.create({
      dueDate: new Date(dueDate),
      questionConfigs,
      additionalInstructions: additionalInstructions || '',
      extractedText,
      originalFileName: req.file.originalname,
      status: 'pending',
    });

    let job: { id: string | undefined } = { id: 'pending' };
    try {
      const added = await Promise.race([
        assessmentQueue.add('generate', { assignmentId: assignment._id.toString() }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Queue timeout')), 10000)
        ),
      ]);
      job = added;
    } catch (queueErr) {
      console.error('Queue add failed (will retry):', queueErr);
    }

    res.status(201).json({
      success: true,
      assignmentId: assignment._id.toString(),
      jobId: job.id,
      extractedPreview: extractedText.slice(0, 600),
      message: 'Assignment created. AI generation starting...',
    });
  } catch (error) {
    next(error);
  }
}

export async function getAssignments(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assignments = await Assignment.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select('-extractedText');

    res.json({ success: true, assignments });
  } catch (error) {
    next(error);
  }
}

export async function getAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assignment = await Assignment.findById(req.params.id).select(
      '-extractedText'
    );
    if (!assignment) {
      throw createError('Assignment not found', 404);
    }
    res.json({ success: true, assignment });
  } catch (error) {
    next(error);
  }
}
