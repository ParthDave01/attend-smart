import { motion } from 'framer-motion';
import { TimetableView } from '@/components/TimetableView';
import { DayOfWeek, ClassSession } from '@/types/attendance';

interface MobileTimetableViewProps {
  getSessionsForDay: (day: DayOfWeek) => (ClassSession & { subjectName: string; subjectColor: string })[];
}

export function MobileTimetableView({ getSessionsForDay }: MobileTimetableViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div>
        <h3 className="text-lg font-semibold text-foreground">Weekly Schedule</h3>
        <p className="text-xs text-muted-foreground">Your class timetable</p>
      </div>
      
      <TimetableView getSessionsForDay={getSessionsForDay} />
    </motion.div>
  );
}
