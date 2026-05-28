import { Request, Response, NextFunction } from 'express';
import { GeneratedPaper } from '../models/GeneratedPaper';
import { createError } from '../middleware/errorHandler';

export async function getPaper(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const paper = await GeneratedPaper.findById(req.params.id).populate(
      'assignmentId',
      '-extractedText'
    );
    if (!paper) {
      throw createError('Generated paper not found', 404);
    }
    res.json({ success: true, paper });
  } catch (error) {
    next(error);
  }
}

export async function getPaperByAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const paper = await GeneratedPaper.findOne({
      assignmentId: req.params.assignmentId,
    }).sort({ createdAt: -1 });

    if (!paper) {
      throw createError('No paper found for this assignment', 404);
    }
    res.json({ success: true, paper });
  } catch (error) {
    next(error);
  }
}
