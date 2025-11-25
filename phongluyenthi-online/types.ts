
export type UserRole = 'teacher' | 'student';

export interface AppUser {
  id: string;
  email: string;
  password?: string;
  name: string;
  role: UserRole;
  createdAt?: number;
}

export interface SubQuestion {
  id: string;
  text: string;
  correct: boolean;
}

export interface Question {
  id: number | string;
  type: 'mc' | 'tf' | 'fb' | 'group';
  topic?: string;
  subject?: string; // Subject for the specific question
  text: string;
  textContent?: string;
  options?: string[]; // For multiple choice
  correct: string | boolean; // Answer key
  explanation?: string;
  imageUrl?: string;
  subQuestions?: SubQuestion[]; // For True/False
  children?: Question[]; // For group questions
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  tags?: string[];
  duration: number; // in minutes
  questions: Question[];
}

export interface ExamResult {
  id?: string;
  examId: string;
  userId: string;
  userName: string;
  score: number;
  timeTaken: number; // in seconds
  submittedAt: number;
}
