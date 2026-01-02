
export enum AppTab {
  DASHBOARD = 'dashboard',
  STUDY_LAB = 'study-lab',
  VOICE_TUTOR = 'voice-tutor',
  VISUAL_GEN = 'visual-gen',
  CAREER_HUB = 'career-hub'
}

export interface StudyInsight {
  summary: string;
  keyTerms: { term: string; definition: string }[];
  quiz: { question: string; options: string[]; answer: string }[];
}

export interface CareerInsight {
  feedback: string;
  suggestions: string[];
  interviewQuestions: string[];
}

export interface UserFeedback {
  rating: number;
  comment: string;
}

export interface TranscriptPart {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface LessonRecord {
  id: string;
  topic: string;
  date: number;
  progress: number;
  transcript: TranscriptPart[];
}
