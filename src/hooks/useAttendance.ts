import { useState, useCallback, useMemo } from 'react';
import { Subject, UserSettings, ClassSession, DayOfWeek, ClassType, SUBJECT_COLORS } from '@/types/attendance';
import { calculateSubjectStats, calculateOverallAttendance, calculateTotalBunkableClasses, generateId } from '@/lib/attendance-utils';

// Sample data for demonstration
const SAMPLE_SUBJECTS: Subject[] = [
  {
    id: '1',
    name: 'Mathematics',
    code: 'MATH101',
    credits: 4,
    color: SUBJECT_COLORS[0],
    totalClasses: 30,
    attendedClasses: 24,
    sessions: [
      { id: 's1', subjectId: '1', day: 'Monday', startTime: '09:00', endTime: '10:00', classType: 'Lecture' },
      { id: 's2', subjectId: '1', day: 'Wednesday', startTime: '09:00', endTime: '10:00', classType: 'Lecture' },
      { id: 's3', subjectId: '1', day: 'Friday', startTime: '09:00', endTime: '10:00', classType: 'Lecture' },
      { id: 's4', subjectId: '1', day: 'Saturday', startTime: '10:00', endTime: '11:00', classType: 'Tutorial' },
    ],
  },
  {
    id: '2',
    name: 'Physics',
    code: 'PHY101',
    credits: 4,
    color: SUBJECT_COLORS[1],
    totalClasses: 24,
    attendedClasses: 20,
    sessions: [
      { id: 's5', subjectId: '2', day: 'Tuesday', startTime: '11:00', endTime: '12:00', classType: 'Lecture' },
      { id: 's6', subjectId: '2', day: 'Thursday', startTime: '11:00', endTime: '12:00', classType: 'Lecture' },
      { id: 's7', subjectId: '2', day: 'Friday', startTime: '14:00', endTime: '16:00', classType: 'Lab' },
    ],
  },
  {
    id: '3',
    name: 'Computer Science',
    code: 'CS101',
    credits: 3,
    color: SUBJECT_COLORS[2],
    totalClasses: 20,
    attendedClasses: 18,
    sessions: [
      { id: 's8', subjectId: '3', day: 'Monday', startTime: '14:00', endTime: '15:00', classType: 'Lecture' },
      { id: 's9', subjectId: '3', day: 'Wednesday', startTime: '14:00', endTime: '16:00', classType: 'Lab' },
    ],
  },
  {
    id: '4',
    name: 'English',
    code: 'ENG101',
    credits: 2,
    color: SUBJECT_COLORS[3],
    totalClasses: 15,
    attendedClasses: 10,
    sessions: [
      { id: 's10', subjectId: '4', day: 'Tuesday', startTime: '09:00', endTime: '10:00', classType: 'Lecture' },
    ],
  },
];

const DEFAULT_SETTINGS: UserSettings = {
  targetPercentage: 75,
  semesterStartDate: '2024-01-15',
  semesterEndDate: '2024-05-15',
  semesterWeeks: 15,
};

export function useAttendance() {
  const [subjects, setSubjects] = useState<Subject[]>(SAMPLE_SUBJECTS);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  // Calculate stats for all subjects
  const subjectStats = useMemo(() => {
    return subjects.map(subject => 
      calculateSubjectStats(subject, settings.targetPercentage, settings.semesterWeeks)
    );
  }, [subjects, settings.targetPercentage, settings.semesterWeeks]);

  // Overall attendance
  const overallAttendance = useMemo(() => 
    calculateOverallAttendance(subjects), 
    [subjects]
  );

  // Total bunkable classes
  const totalBunkable = useMemo(() => 
    calculateTotalBunkableClasses(subjects, settings.targetPercentage, settings.semesterWeeks),
    [subjects, settings.targetPercentage, settings.semesterWeeks]
  );

  // Add a new subject
  const addSubject = useCallback((
    name: string,
    code: string,
    credits: number,
    sessions: Omit<ClassSession, 'id' | 'subjectId'>[]
  ) => {
    const subjectId = generateId();
    const colorIndex = subjects.length % SUBJECT_COLORS.length;
    
    const newSubject: Subject = {
      id: subjectId,
      name,
      code,
      credits,
      color: SUBJECT_COLORS[colorIndex],
      totalClasses: 0,
      attendedClasses: 0,
      sessions: sessions.map((s, index) => ({
        ...s,
        id: `${subjectId}-s${index}`,
        subjectId,
      })),
    };
    
    setSubjects(prev => [...prev, newSubject]);
    return newSubject;
  }, [subjects.length]);

  // Remove a subject
  const removeSubject = useCallback((subjectId: string) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
  }, []);

  // Mark attendance (increment attended and total)
  const markAttendance = useCallback((subjectId: string, attended: boolean) => {
    setSubjects(prev => prev.map(subject => {
      if (subject.id === subjectId) {
        return {
          ...subject,
          totalClasses: subject.totalClasses + 1,
          attendedClasses: attended ? subject.attendedClasses + 1 : subject.attendedClasses,
        };
      }
      return subject;
    }));
  }, []);

  // Undo last attendance mark
  const undoAttendance = useCallback((subjectId: string, wasAttended: boolean) => {
    setSubjects(prev => prev.map(subject => {
      if (subject.id === subjectId && subject.totalClasses > 0) {
        return {
          ...subject,
          totalClasses: subject.totalClasses - 1,
          attendedClasses: wasAttended 
            ? Math.max(0, subject.attendedClasses - 1) 
            : subject.attendedClasses,
        };
      }
      return subject;
    }));
  }, []);

  // Update target percentage
  const updateTargetPercentage = useCallback((target: number) => {
    setSettings(prev => ({ ...prev, targetPercentage: target }));
  }, []);

  // Update semester weeks
  const updateSemesterWeeks = useCallback((weeks: number) => {
    setSettings(prev => ({ ...prev, semesterWeeks: weeks }));
  }, []);

  // Get sessions for a specific day
  const getSessionsForDay = useCallback((day: DayOfWeek) => {
    const sessions: (ClassSession & { subjectName: string; subjectColor: string })[] = [];
    
    subjects.forEach(subject => {
      subject.sessions
        .filter(session => session.day === day)
        .forEach(session => {
          sessions.push({
            ...session,
            subjectName: subject.name,
            subjectColor: subject.color,
          });
        });
    });
    
    // Sort by start time
    return sessions.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [subjects]);

  return {
    subjects,
    settings,
    subjectStats,
    overallAttendance,
    totalBunkable,
    addSubject,
    removeSubject,
    markAttendance,
    undoAttendance,
    updateTargetPercentage,
    updateSemesterWeeks,
    getSessionsForDay,
  };
}
