import { useState, useCallback, useMemo, useEffect } from 'react';
import { Subject, UserSettings, ClassSession, DayOfWeek, SUBJECT_COLORS } from '@/types/attendance';
import { calculateSubjectStats, calculateOverallAttendance, calculateTotalBunkableClasses } from '@/lib/attendance-utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const DEFAULT_SETTINGS: UserSettings = {
  targetPercentage: 75,
  semesterStartDate: '2024-01-15',
  semesterEndDate: '2024-05-15',
  semesterWeeks: 15,
};

export function useAttendance() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  // Load subjects from database
  useEffect(() => {
    if (!user) {
      setSubjects([]);
      setLoading(false);
      return;
    }

    loadSubjects();
    loadSettings();
  }, [user]);

  const loadSubjects = async () => {
    if (!user) return;

    try {
      const { data: subjectsData, error: subjectsError } = await supabase
        .from('subjects')
        .select('*')
        .eq('user_id', user.id);

      if (subjectsError) throw subjectsError;

      if (subjectsData) {
        // Load sessions for each subject
        const subjectsWithSessions = await Promise.all(
          subjectsData.map(async (subject) => {
            const { data: sessionsData } = await supabase
              .from('class_sessions')
              .select('*')
              .eq('subject_id', subject.id);

            return {
              id: subject.id,
              name: subject.name,
              code: subject.code,
              credits: subject.credits,
              color: subject.color,
              totalClasses: subject.total_classes,
              attendedClasses: subject.attended_classes,
              sessions: (sessionsData || []).map((s) => ({
                id: s.id,
                subjectId: s.subject_id,
                day: s.day as DayOfWeek,
                startTime: s.start_time,
                endTime: s.end_time,
                classType: s.class_type as 'Lecture' | 'Lab' | 'Tutorial',
              })),
            };
          })
        );

        setSubjects(subjectsWithSessions);
      }
    } catch (error) {
      console.error('Error loading subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setSettings({
          targetPercentage: data.target_percentage,
          semesterWeeks: data.semester_weeks,
          semesterStartDate: data.semester_start_date || DEFAULT_SETTINGS.semesterStartDate,
          semesterEndDate: data.semester_end_date || DEFAULT_SETTINGS.semesterEndDate,
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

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
  const addSubject = useCallback(async (
    name: string,
    code: string,
    credits: number,
    sessions: Omit<ClassSession, 'id' | 'subjectId'>[]
  ) => {
    if (!user) return null;

    const colorIndex = subjects.length % SUBJECT_COLORS.length;
    
    try {
      // Insert subject
      const { data: subjectData, error: subjectError } = await supabase
        .from('subjects')
        .insert({
          user_id: user.id,
          name,
          code,
          credits,
          color: SUBJECT_COLORS[colorIndex],
          total_classes: 0,
          attended_classes: 0,
        })
        .select()
        .single();

      if (subjectError) throw subjectError;

      // Insert sessions
      if (subjectData && sessions.length > 0) {
        const { error: sessionsError } = await supabase
          .from('class_sessions')
          .insert(
            sessions.map((s) => ({
              subject_id: subjectData.id,
              day: s.day,
              start_time: s.startTime,
              end_time: s.endTime,
              class_type: s.classType,
            }))
          );

        if (sessionsError) throw sessionsError;
      }

      // Reload subjects
      await loadSubjects();
      return subjectData;
    } catch (error) {
      console.error('Error adding subject:', error);
      toast.error('Failed to add subject');
      return null;
    }
  }, [user, subjects.length]);

  // Update a subject
  const updateSubject = useCallback(async (
    subjectId: string,
    updates: { name?: string; code?: string; credits?: number }
  ) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('subjects')
        .update(updates)
        .eq('id', subjectId);

      if (error) throw error;

      // Update local state
      setSubjects(prev => prev.map(s => 
        s.id === subjectId ? { ...s, ...updates } : s
      ));
      
      return true;
    } catch (error) {
      console.error('Error updating subject:', error);
      toast.error('Failed to update subject');
      return false;
    }
  }, [user]);

  // Remove a subject
  const removeSubject = useCallback(async (subjectId: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('subjects')
        .delete()
        .eq('id', subjectId);

      if (error) throw error;

      setSubjects(prev => prev.filter(s => s.id !== subjectId));
      return true;
    } catch (error) {
      console.error('Error removing subject:', error);
      toast.error('Failed to remove subject');
      return false;
    }
  }, [user]);

  // Mark attendance (increment attended and total)
  const markAttendance = useCallback(async (subjectId: string, attended: boolean) => {
    if (!user) return false;

    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return false;

    try {
      const { error } = await supabase
        .from('subjects')
        .update({
          total_classes: subject.totalClasses + 1,
          attended_classes: attended ? subject.attendedClasses + 1 : subject.attendedClasses,
        })
        .eq('id', subjectId);

      if (error) throw error;

      // Update local state
      setSubjects(prev => prev.map(s => {
        if (s.id === subjectId) {
          return {
            ...s,
            totalClasses: s.totalClasses + 1,
            attendedClasses: attended ? s.attendedClasses + 1 : s.attendedClasses,
          };
        }
        return s;
      }));

      return true;
    } catch (error) {
      console.error('Error marking attendance:', error);
      return false;
    }
  }, [user, subjects]);

  // Undo last attendance mark
  const undoAttendance = useCallback(async (subjectId: string, wasAttended: boolean) => {
    if (!user) return false;

    const subject = subjects.find(s => s.id === subjectId);
    if (!subject || subject.totalClasses <= 0) return false;

    try {
      const { error } = await supabase
        .from('subjects')
        .update({
          total_classes: subject.totalClasses - 1,
          attended_classes: wasAttended 
            ? Math.max(0, subject.attendedClasses - 1) 
            : subject.attendedClasses,
        })
        .eq('id', subjectId);

      if (error) throw error;

      setSubjects(prev => prev.map(s => {
        if (s.id === subjectId && s.totalClasses > 0) {
          return {
            ...s,
            totalClasses: s.totalClasses - 1,
            attendedClasses: wasAttended 
              ? Math.max(0, s.attendedClasses - 1) 
              : s.attendedClasses,
          };
        }
        return s;
      }));

      return true;
    } catch (error) {
      console.error('Error undoing attendance:', error);
      return false;
    }
  }, [user, subjects]);

  // Update target percentage
  const updateTargetPercentage = useCallback(async (target: number) => {
    if (!user) return;

    setSettings(prev => ({ ...prev, targetPercentage: target }));

    try {
      await supabase
        .from('user_settings')
        .update({ target_percentage: target })
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Error updating target percentage:', error);
    }
  }, [user]);

  // Update semester weeks
  const updateSemesterWeeks = useCallback(async (weeks: number) => {
    if (!user) return;

    setSettings(prev => ({ ...prev, semesterWeeks: weeks }));

    try {
      await supabase
        .from('user_settings')
        .update({ semester_weeks: weeks })
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Error updating semester weeks:', error);
    }
  }, [user]);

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
    loading,
    addSubject,
    updateSubject,
    removeSubject,
    markAttendance,
    undoAttendance,
    updateTargetPercentage,
    updateSemesterWeeks,
    getSessionsForDay,
    refreshSubjects: loadSubjects,
  };
}
