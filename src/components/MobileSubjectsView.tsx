import { motion } from 'framer-motion';
import { SubjectCard } from '@/components/SubjectCard';
import { AddSubjectDialog } from '@/components/AddSubjectDialog';
import type { SubjectStats } from '@/types/attendance';

interface MobileSubjectsViewProps {
  subjectStats: SubjectStats[];
  targetPercentage: number;
  onMarkAttended: (subjectId: string, subjectName: string) => void;
  onMarkMissed: (subjectId: string, subjectName: string) => void;
  onUpdate: (subjectId: string, updates: { name?: string; code?: string }) => Promise<boolean>;
  onDelete: (subjectId: string, subjectName: string) => Promise<boolean>;
  onViewGrades: (subject: { id: string; name: string; color: string }) => void;
  onAddSubject: (name: string, code: string, credits: number, sessions: any) => void;
}

export function MobileSubjectsView({
  subjectStats,
  targetPercentage,
  onMarkAttended,
  onMarkMissed,
  onUpdate,
  onDelete,
  onViewGrades,
  onAddSubject,
}: MobileSubjectsViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Your Subjects</h3>
          <p className="text-xs text-muted-foreground">Track attendance for each subject</p>
        </div>
        <AddSubjectDialog onAdd={onAddSubject} />
      </div>

      {subjectStats.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 border-2 border-dashed border-border rounded-xl"
        >
          <p className="text-muted-foreground mb-2">No subjects added yet</p>
          <p className="text-sm text-muted-foreground">
            Tap "Add Subject" to start tracking
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {subjectStats.map((stats, index) => (
            <motion.div
              key={stats.subject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <SubjectCard
                stats={stats}
                targetPercentage={targetPercentage}
                onMarkAttended={() => onMarkAttended(stats.subject.id, stats.subject.name)}
                onMarkMissed={() => onMarkMissed(stats.subject.id, stats.subject.name)}
                onUpdate={(updates) => onUpdate(stats.subject.id, updates)}
                onDelete={() => onDelete(stats.subject.id, stats.subject.name)}
                onViewGrades={() => onViewGrades({
                  id: stats.subject.id,
                  name: stats.subject.name,
                  color: stats.subject.color,
                })}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
