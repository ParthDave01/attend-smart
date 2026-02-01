import { Subject, SubjectStats, UserSettings } from '@/types/attendance';

/**
 * Calculate attendance statistics for a subject
 * 
 * Formula breakdown:
 * - Current % = (attended / total) * 100
 * - Classes needed = ceil(target% * total / 100)
 * - Can bunk = total - classesNeeded - (totalScheduled - attended)
 *            = attended - classesNeeded + remaining
 */
export function calculateSubjectStats(
  subject: Subject,
  targetPercentage: number,
  semesterWeeks: number
): SubjectStats {
  // Total classes in semester = sessions per week * weeks
  const totalSessionsPerWeek = subject.sessions.length;
  const totalClassesInSemester = totalSessionsPerWeek * semesterWeeks;
  
  // Current percentage
  const currentPercentage = subject.totalClasses > 0
    ? (subject.attendedClasses / subject.totalClasses) * 100
    : 100;
  
  // Classes needed to achieve target percentage over entire semester
  const classesNeededForTarget = Math.ceil((targetPercentage / 100) * totalClassesInSemester);
  
  // How many more classes can be bunked while still meeting target
  // Remaining classes in semester
  const remainingClasses = totalClassesInSemester - subject.totalClasses;
  
  // Total classes that will be attended if all remaining are attended
  const maxPossibleAttendance = subject.attendedClasses + remainingClasses;
  
  // Can bunk = maxPossible - needed
  const canBunk = Math.max(0, maxPossibleAttendance - classesNeededForTarget);
  
  // Determine status based on ability to bunk
  let status: 'safe' | 'warning' | 'danger';
  if (canBunk >= 3) {
    status = 'safe';
  } else if (canBunk >= 1) {
    status = 'warning';
  } else {
    status = 'danger';
  }
  
  return {
    subject,
    currentPercentage,
    classesNeededForTarget,
    canBunk,
    status,
  };
}

/**
 * Calculate overall attendance percentage across all subjects
 */
export function calculateOverallAttendance(subjects: Subject[]): number {
  const totalAttended = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
  const totalClasses = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  
  return totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 100;
}

/**
 * Calculate total bunkable classes across all subjects
 */
export function calculateTotalBunkableClasses(
  subjects: Subject[],
  targetPercentage: number,
  semesterWeeks: number
): number {
  return subjects.reduce((sum, subject) => {
    const stats = calculateSubjectStats(subject, targetPercentage, semesterWeeks);
    return sum + stats.canBunk;
  }, 0);
}

/**
 * Get status color class based on attendance status
 */
export function getStatusColor(status: 'safe' | 'warning' | 'danger'): string {
  switch (status) {
    case 'safe':
      return 'text-success';
    case 'warning':
      return 'text-warning';
    case 'danger':
      return 'text-destructive';
  }
}

/**
 * Get status background class
 */
export function getStatusBgColor(status: 'safe' | 'warning' | 'danger'): string {
  switch (status) {
    case 'safe':
      return 'bg-success/10';
    case 'warning':
      return 'bg-warning/10';
    case 'danger':
      return 'bg-destructive/10';
  }
}

/**
 * Format time from 24hr to 12hr format
 */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}
