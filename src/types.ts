export interface Course {
  id: string;
  title: string;
  tagline?: string;
  category: string;
  description: string;
  duration: string;
  price: string;
  rating: number;
  image: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
  syllabus?: SyllabusItem[];
}

export interface Lesson {
  title: string;
  duration: string;
  videoUrl?: string;
  description: string;
  content: string;
  text?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface SyllabusItem {
  title: string;
  description?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ForumPost {
  id: string;
  author: string;
  role: string;
  content: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  email: string;
  enrolledCourses: { [courseId: string]: 'In Progress' | 'Completed' };
  completedLessons: string[]; // lesson keys e.g. "courseId-lessonIndex"
  examScore?: number;
  examDate?: string;
  studyLogs?: StudyLog[];
  completedQuizzes?: CompletedQuiz[];
  compiledCount?: number;
  subscription?: UserSubscription;
  invoices?: Invoice[];
  attendanceRecords?: AttendanceRecord[];
  completedExams?: { [courseId: string]: { score: number; total: number; date: string } };
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonIndex: number;
  lessonTitle: string;
  status: 'Present' | 'Late' | 'Absent';
  date: string; // YYYY-MM-DD
  timeSpentMinutes: number;
  remarks?: string;
}

export interface UserSubscription {
  tier: 'Free' | 'Basic' | 'Premium' | 'Pro';
  interval: 'monthly' | 'yearly';
  startDate: string;
  nextBillingDate: string;
  status: 'Active' | 'Cancelled' | 'Expired';
}

export interface Invoice {
  id: string;
  planName: string;
  billingInterval: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  paymentMethod: 'UPI' | 'Card' | 'Net Banking' | 'Wallet' | 'PayPal';
  paymentDetails: string; // e.g. UPI ID or masked card
  status: 'Paid' | 'Failed' | 'Pending';
  timestamp: string;
}

export interface StudyLog {
  id: string;
  courseId: string;
  courseTitle: string;
  durationMinutes: number;
  notes: string;
  timestamp: string;
}

export interface CompletedQuiz {
  courseId: string;
  courseTitle: string;
  score: number;
  totalQuestions: number;
  timestamp: string;
}

