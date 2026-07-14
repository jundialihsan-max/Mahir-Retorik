export interface MenuItem {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  order: number;
  active: boolean;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  order: number;
  active: boolean;
}

export interface Material {
  id: string;
  title: string;
  content: string; // Markdown supported
  categoryId: string;
  level: string; // "VII" | "VIII" | "IX" | "Umum"
  order: number;
  active: boolean;
  practicalExercise?: string; // Speaking practice prompt
  caseStudy?: string; // Study case
}

export interface RhetoricFigure {
  id: string;
  name: string;
  era: string;
  biography: string;
  keyTeachings: string; // Markdown or bullet points
  famousQuote: string;
  imageUrl?: string;
  active: boolean;
  order: number;
}

export interface QuizQuestion {
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  questions: QuizQuestion[];
  active: boolean;
  order: number;
}

export interface AppSettings {
  title: string;
  subtitle: string;
  school: string;
  author: string;
  themeColor: string; // md3 color schemes
  welcomeMessage: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: "admin" | "student";
  createdAt: string;
}

export interface SpeechEvaluation {
  score: number;
  structureFeedback: string;
  rhetoricFeedback: string;
  strengths: string[];
  suggestions: string[];
  fullReview: string;
}
