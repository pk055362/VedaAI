import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion {
  questionNumber: number;
  type: string;
  question: string;
  options?: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
}

export interface ISection {
  title: string;
  instruction: string;
  questions: IQuestion[];
}

export interface IGeneratedContent {
  title: string;
  duration: string;
  totalMarks: number;
  instructions: string[];
  sections: ISection[];
}

export interface IGeneratedPaper extends Document {
  assignmentId: mongoose.Types.ObjectId;
  generatedContent: IGeneratedContent;
  createdAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  questionNumber: { type: Number, required: true },
  type: { type: String, required: true },
  question: { type: String, required: true },
  options: [{ type: String }],
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
  },
  marks: { type: Number, required: true },
});

const SectionSchema = new Schema<ISection>({
  title: { type: String, required: true },
  instruction: { type: String, required: true },
  questions: { type: [QuestionSchema], required: true },
});

const GeneratedPaperSchema = new Schema<IGeneratedPaper>(
  {
    assignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
    },
    generatedContent: {
      title: { type: String, required: true },
      duration: { type: String, required: true },
      totalMarks: { type: Number, required: true },
      instructions: [{ type: String }],
      sections: [SectionSchema],
    },
  },
  { timestamps: true }
);

export const GeneratedPaper = mongoose.model<IGeneratedPaper>(
  'GeneratedPaper',
  GeneratedPaperSchema
);
