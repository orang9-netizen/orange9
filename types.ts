
export interface FoodLogEntry {
  id: string;
  name: string;
  timestamp: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  serving: string;
}

export interface WaterLog {
  amount: number; // in ml
  timestamp: number;
}

export interface HealthSyncData {
  steps: number;
  heartRate: number;
  sleepHours: number;
  sleepQuality: number; // 0-100
  lastSynced: number;
}

export interface MindLog {
  id: string;
  type: 'meditation' | 'breathing' | 'focus' | 'sleep' | 'mobility';
  duration: number; // minutes
  moodBefore?: string;
  moodAfter?: string;
  timestamp: number;
  notes?: string;
}

export interface MealPlanItem {
  time: string;
  name: string;
  calories: number;
  macros: { p: number; c: number; f: number };
  suggestion: string;
  why: string;
}

export interface UserProfile {
  name: string;
  weight: number;
  height: number;
  age: number;
  goal: 'lose' | 'maintain' | 'gain';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  restrictions?: string[];
  waterGoal: number; 
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  calorieGoal: number;
  isPlatinum: boolean;
  xp: number;
  level: number;
  streak: number;
  badges: string[];
}

export interface WorkoutGoal {
  id: string;
  type: 'calories' | 'duration' | 'distance';
  target: number;
  current: number;
  label: string;
}

export interface WorkoutEntry {
  id: string;
  name: string;
  duration: number; 
  caloriesBurned: number;
  distance?: number; 
  type: string;
  timestamp: number;
  preWorkoutNutrition?: string;
  postWorkoutNutrition?: string;
}

export interface ProgressSnapshot {
  id: string;
  date: number;
  imageUrl: string;
  aiAnalysis?: string;
  weight: number;
}

export interface Recipe {
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  xp: number;
  level: number;
  isCurrentUser?: boolean;
}

// Fixed missing Badge interface
export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
}