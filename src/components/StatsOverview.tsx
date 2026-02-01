import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Target, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface StatsOverviewProps {
  overallAttendance: number;
  totalBunkable: number;
  targetPercentage: number;
  totalSubjects: number;
}

export function StatsOverview({ 
  overallAttendance, 
  totalBunkable, 
  targetPercentage,
  totalSubjects 
}: StatsOverviewProps) {
  const isOnTrack = overallAttendance >= targetPercentage;
  
  const stats = [
    {
      title: 'Overall Attendance',
      value: `${overallAttendance.toFixed(1)}%`,
      subtitle: `Target: ${targetPercentage}%`,
      icon: <TrendingUp className="w-5 h-5" />,
      color: isOnTrack ? 'bg-success' : 'bg-warning',
      textColor: isOnTrack ? 'text-success' : 'text-warning',
      progress: overallAttendance,
    },
    {
      title: 'Bunk Bank',
      value: totalBunkable.toString(),
      subtitle: 'Classes you can skip',
      icon: <Zap className="w-5 h-5" />,
      color: 'bg-primary',
      textColor: 'text-primary',
      highlight: true,
    },
    {
      title: 'Target',
      value: `${targetPercentage}%`,
      subtitle: 'Required attendance',
      icon: <Target className="w-5 h-5" />,
      color: 'bg-accent',
      textColor: 'text-accent',
    },
    {
      title: 'Subjects',
      value: totalSubjects.toString(),
      subtitle: 'Being tracked',
      icon: <Calendar className="w-5 h-5" />,
      color: 'bg-muted-foreground',
      textColor: 'text-muted-foreground',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className={`p-5 card-shadow hover:card-shadow-lg transition-all duration-300 ${stat.highlight ? 'ring-2 ring-primary/20' : ''}`}>
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${stat.color} bg-opacity-10 flex items-center justify-center ${stat.textColor}`}>
                {stat.icon}
              </div>
              {stat.highlight && (
                <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                  Free days!
                </span>
              )}
            </div>
            
            <div>
              <h3 className="text-2xl font-bold text-foreground">{stat.value}</h3>
              <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
              <p className="text-xs text-muted-foreground/70">{stat.subtitle}</p>
            </div>
            
            {stat.progress !== undefined && (
              <div className="mt-3">
                <Progress 
                  value={Math.min(stat.progress, 100)} 
                  className="h-1.5"
                />
              </div>
            )}
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
