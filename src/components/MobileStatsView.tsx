import { motion } from 'framer-motion';
import { StatsOverview } from '@/components/StatsOverview';
import { AttendanceChart } from '@/components/AttendanceChart';
import type { SubjectStats } from '@/types/attendance';

interface MobileStatsViewProps {
  overallAttendance: number;
  totalBunkable: number;
  targetPercentage: number;
  totalSubjects: number;
  subjectStats: SubjectStats[];
}

export function MobileStatsView({
  overallAttendance,
  totalBunkable,
  targetPercentage,
  totalSubjects,
  subjectStats,
}: MobileStatsViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-3">Overview</h3>
        <StatsOverview 
          overallAttendance={overallAttendance}
          totalBunkable={totalBunkable}
          targetPercentage={targetPercentage}
          totalSubjects={totalSubjects}
        />
      </div>

      {subjectStats.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">Attendance Chart</h3>
          <AttendanceChart 
            subjectStats={subjectStats}
            targetPercentage={targetPercentage}
          />
        </div>
      )}
    </motion.div>
  );
}
