
export type Language = 'en' | 'it' | 'de' | 'fr' | 'es' | 'pt' | 'cn';

export interface UserProfile {
  name: string;
  heightCm: number;
  weightKg: number;
  age: number;
  experience: 'Beginner' | 'Intermediate' | 'Advanced';
  goal: 'Weight Loss' | 'Muscle Gain' | 'Recomp' | 'Maintenance';
  gender?: 'Male' | 'Female' | 'Other';
  language: Language;
}

export interface BodyStatLog {
  date: string;
  weight: number;
  bodyFat?: number;
}

export interface ExerciseSet {
  id: string;
  reps: number;
  weight: number;
  completed: boolean;
  rpe?: number;
}

export interface Exercise {
  id: string;
  name: string;
  targetMuscle: string;
  sets: ExerciseSet[];
  restSeconds: number;
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  title: string;
  date: string; // ISO string
  exercises: Exercise[];
  status: 'planned' | 'in-progress' | 'completed';
  durationMinutes?: number;
}

// Manual Planning Types
export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface ExerciseTemplate {
  id: string;
  name: string;
  sets: number;
  reps: string; // e.g. "8-12"
  weight?: number; // Target weight suggestion
  restSeconds: number;
}

export interface WorkoutPlan {
  id: string;
  name: string; // e.g. "Push Day"
  schedule: DayOfWeek[];
  exercises: ExerciseTemplate[];
}

// AI Generation Types
export interface AIPlanRequest {
  userProfile: UserProfile;
  daysPerWeek: number;
  equipment: string;
  language: Language;
}

export interface GeneratedExercise {
  name: string;
  sets: number;
  reps: string; // e.g. "8-12"
  rest: number;
  notes: string;
}

export interface GeneratedDay {
  dayName: string;
  focus: string;
  exercises: GeneratedExercise[];
}

export interface GeneratedPlan {
  planName: string;
  description: string;
  schedule: GeneratedDay[];
}
