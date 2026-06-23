export interface QuizQuestion {
  id: string;
  question: string;
  imagePrompt?: string;
  options: string[];
  correctAnswer: string; // 'A', 'B', 'C', or 'D'
  explanation: string;
}

export interface Quiz {
  title: string;
  grade: string;      // "Grade 4" | "Grade 5"
  subject: string;    // "Science" | "Mathematics" | "English" | "Araling Panlipunan" | "Filipino" | "EPP" | "Makabayan"
  quizType: string;   // "Diagnostic" | "Formative" | "Summative"
  week: string;       // e.g., "Week 1-2", "Week 3-4"
  topic: string;
  questions: QuizQuestion[];
}
