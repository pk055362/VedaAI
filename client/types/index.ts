export interface QuestionConfig {
  type: string;
  count: number;
  marks: number;
}

export interface Assignment {
  _id: string;
  dueDate: string;
  questionConfigs: QuestionConfig[];
  additionalInstructions: string;
  originalFileName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface Question {
  questionNumber: number;
  type: string;
  question: string;
  options?: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
}

export interface Section {
  title: string;
  instruction: string;
  questions: Question[];
}

export interface GeneratedContent {
  title: string;
  duration: string;
  totalMarks: number;
  instructions: string[];
  sections: Section[];
}

export interface GeneratedPaper {
  _id: string;
  assignmentId: string | Assignment;
  generatedContent: GeneratedContent;
  createdAt: string;
}

export interface GenerationState {
  status: 'idle' | 'generating' | 'completed' | 'failed';
  progress: number;
  message: string;
  paperId?: string;
  error?: string;
}

export interface CreateAssignmentResponse {
  success: boolean;
  assignmentId: string;
  jobId: string;
  extractedPreview: string;
  message: string;
}
