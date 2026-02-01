// Core types for the Attendify application

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export type ClassType = 'Lecture' | 'Lab' | 'Tutorial';

export interface ClassSession {
  id: string;
  subjectId: string;
  day: DayOfWeek;
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
  classType: ClassType;
  room?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
  color: string;
  totalClasses: number;
  attendedClasses: number;
  sessions: ClassSession[];
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  subjectId: string;
  date: string; // ISO date string
  attended: boolean;
}

export interface UserSettings {
  targetPercentage: number;
  semesterStartDate: string;
  semesterEndDate: string;
  semesterWeeks: number;
}

// Calculated stats for a subject
export interface SubjectStats {
  subject: Subject;
  currentPercentage: number;
  classesNeededForTarget: number;
  canBunk: number;
  status: 'safe' | 'warning' | 'danger';
}

// Days of the week in order
export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

// Subject colors palette
export const SUBJECT_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#84CC16', // Lime
];
