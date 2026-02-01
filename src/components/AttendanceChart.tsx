import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SubjectStats } from '@/types/attendance';
import { BarChart3 } from 'lucide-react';

interface AttendanceChartProps {
  subjectStats: SubjectStats[];
  targetPercentage: number;
}

export function AttendanceChart({ subjectStats, targetPercentage }: AttendanceChartProps) {
  const chartData = useMemo(() => {
    return subjectStats.map(({ subject, currentPercentage, status }) => ({
      name: subject.code,
      fullName: subject.name,
      attendance: Math.round(currentPercentage),
      color: subject.color,
      status,
    }));
  }, [subjectStats]);

  return (
    <Card className="p-5 card-shadow">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Attendance Overview</h3>
          <p className="text-xs text-muted-foreground">Subject-wise breakdown</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="h-64"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis 
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
                      <p className="font-medium text-foreground">{data.fullName}</p>
                      <p className="text-sm text-muted-foreground">
                        Attendance: <span className="font-semibold text-foreground">{data.attendance}%</span>
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            {/* Target line */}
            <Bar dataKey="attendance" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Target reference */}
      <div className="flex items-center justify-center gap-4 mt-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-destructive rounded" />
          <span className="text-muted-foreground">Target: {targetPercentage}%</span>
        </div>
      </div>
    </Card>
  );
}
