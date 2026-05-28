import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestionConfig {
  type: string;
  count: number;
  marks: number;
}

export interface IAssignment extends Document {
  dueDate: Date;
  questionConfigs: IQuestionConfig[];
  additionalInstructions: string;
  extractedText: string;
  originalFileName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

const QuestionConfigSchema = new Schema<IQuestionConfig>({
  type: { type: String, required: true },
  count: { type: Number, required: true, min: 1 },
  marks: { type: Number, required: true, min: 1 },
});

const AssignmentSchema = new Schema<IAssignment>(
  {
    dueDate: { type: Date, required: true },
    questionConfigs: { type: [QuestionConfigSchema], required: true },
    additionalInstructions: { type: String, default: '' },
    extractedText: { type: String, required: true },
    originalFileName: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export const Assignment = mongoose.model<IAssignment>('Assignment', AssignmentSchema);
