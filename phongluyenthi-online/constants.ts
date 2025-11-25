import { AppUser, Exam } from './types';

export const COLLECTION_EXAMS = 'exams';
export const COLLECTION_USERS = 'app_users';
export const COLLECTION_RESULTS = 'results';

export const DEFAULT_ADMIN: AppUser = {
  id: 'admin-default',
  email: 'admin@phongluyenthi.com',
  password: 'admin',
  name: 'Administrator',
  role: 'teacher'
};

export const SEED_EXAMS: Exam[] = [
  {
    id: "exam-sample-01",
    title: "Đề thi thử THPT QG Toán 2025 - Mã 101",
    subject: "Toán",
    tags: ["Toán 12", "HK1", "Đề Thi Thử"],
    duration: 90,
    questions: [
      { 
        id: 17154, type: "mc", topic: "Hàm số",
        text: "Hàm số $y = x^3 - 3x^2 + 2$ nghịch biến trên khoảng nào?", 
        options: ["$(0; 2)$", "$(-\\infty; 0)$", "$(2; +\\infty)$", "$(0; +\\infty)$"], correct: "A",
        explanation: "Ta có $y' = 3x^2 - 6x$. Cho $y' < 0 \\Leftrightarrow 3x(x - 2) < 0 \\Leftrightarrow 0 < x < 2$."
      }
    ]
  }
];