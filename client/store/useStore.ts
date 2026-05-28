import { create } from 'zustand';
import { Assignment, GenerationState } from '@/types';

interface AppStore {
  assignments: Assignment[];
  setAssignments: (assignments: Assignment[]) => void;
  addAssignment: (assignment: Assignment) => void;

  generation: GenerationState;
  setGeneration: (update: Partial<GenerationState>) => void;
  resetGeneration: () => void;

  currentAssignmentId: string | null;
  setCurrentAssignmentId: (id: string | null) => void;

  extractedPreview: string;
  setExtractedPreview: (preview: string) => void;
}

const initialGeneration: GenerationState = {
  status: 'idle',
  progress: 0,
  message: '',
  paperId: undefined,
  error: undefined,
};

export const useStore = create<AppStore>((set) => ({
  assignments: [],
  setAssignments: (assignments) => set({ assignments }),
  addAssignment: (assignment) =>
    set((state) => ({ assignments: [assignment, ...state.assignments] })),

  generation: initialGeneration,
  setGeneration: (update) =>
    set((state) => ({ generation: { ...state.generation, ...update } })),
  resetGeneration: () => set({ generation: initialGeneration }),

  currentAssignmentId: null,
  setCurrentAssignmentId: (id) => set({ currentAssignmentId: id }),

  extractedPreview: '',
  setExtractedPreview: (preview) => set({ extractedPreview: preview }),
}));
