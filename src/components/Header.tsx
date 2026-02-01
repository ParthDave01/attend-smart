import { motion } from 'framer-motion';
import { BookOpen, TrendingUp, Calendar } from 'lucide-react';

interface HeaderProps {
  overallAttendance: number;
  totalBunkable: number;
  targetPercentage: number;
}

export function Header({ overallAttendance, totalBunkable, targetPercentage }: HeaderProps) {
  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.02 }}
          >
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Attendify</h1>
              <p className="text-xs text-muted-foreground">Smart Attendance Planner</p>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <div className="hidden md:flex items-center gap-6">
            <QuickStat 
              icon={<TrendingUp className="w-4 h-4" />}
              label="Current"
              value={`${overallAttendance.toFixed(1)}%`}
              color={overallAttendance >= targetPercentage ? 'text-success' : 'text-warning'}
            />
            <QuickStat 
              icon={<Calendar className="w-4 h-4" />}
              label="Can Bunk"
              value={`${totalBunkable}`}
              color="text-primary"
            />
          </div>
        </div>
      </div>
    </motion.header>
  );
}

interface QuickStatProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function QuickStat({ icon, label, value, color }: QuickStatProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-muted-foreground">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-sm font-semibold ${color}`}>{value}</p>
      </div>
    </div>
  );
}
