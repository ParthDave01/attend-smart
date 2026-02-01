import { motion } from 'framer-motion';
import { Plus, Minus, TrendingUp, TrendingDown, Minus as MinusIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { SubjectStats } from '@/types/attendance';
import { getStatusColor, getStatusBgColor } from '@/lib/attendance-utils';

interface SubjectCardProps {
  stats: SubjectStats;
  targetPercentage: number;
  onMarkAttended: () => void;
  onMarkMissed: () => void;
}

export function SubjectCard({ 
  stats, 
  targetPercentage, 
  onMarkAttended, 
  onMarkMissed 
}: SubjectCardProps) {
  const { subject, currentPercentage, canBunk, status } = stats;
  const isAboveTarget = currentPercentage >= targetPercentage;
  
  const StatusIcon = isAboveTarget ? TrendingUp : currentPercentage > 0 ? TrendingDown : MinusIcon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="p-5 card-shadow hover:card-shadow-lg transition-all duration-300 overflow-hidden">
        {/* Color accent bar */}
        <div 
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: subject.color }}
        />
        
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: subject.color }}
            >
              {subject.code.slice(0, 3)}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{subject.name}</h3>
              <p className="text-xs text-muted-foreground">{subject.code} • {subject.credits} credits</p>
            </div>
          </div>
          
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${getStatusBgColor(status)}`}>
            <StatusIcon className={`w-3 h-3 ${getStatusColor(status)}`} />
            <span className={`text-xs font-medium ${getStatusColor(status)}`}>
              {currentPercentage.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Attendance Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">
              {subject.attendedClasses} / {subject.totalClasses} classes
            </span>
            <span className={getStatusColor(status)}>
              Target: {targetPercentage}%
            </span>
          </div>
          <Progress 
            value={currentPercentage} 
            className="h-2"
          />
        </div>

        {/* Bunk Bank */}
        <div className={`p-3 rounded-lg ${getStatusBgColor(status)} mb-4`}>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Can bunk</span>
            <span className={`text-lg font-bold ${getStatusColor(status)}`}>
              {canBunk} {canBunk === 1 ? 'class' : 'classes'}
            </span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
            onClick={onMarkMissed}
          >
            <Minus className="w-4 h-4 mr-1" />
            Missed
          </Button>
          <Button 
            size="sm" 
            className="flex-1 bg-success hover:bg-success/90 text-success-foreground"
            onClick={onMarkAttended}
          >
            <Plus className="w-4 h-4 mr-1" />
            Attended
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
