import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { DayOfWeek, DAYS_OF_WEEK, ClassSession } from '@/types/attendance';
import { formatTime } from '@/lib/attendance-utils';
import { Clock } from 'lucide-react';

interface TimetableViewProps {
  getSessionsForDay: (day: DayOfWeek) => (ClassSession & { subjectName: string; subjectColor: string })[];
}

export function TimetableView({ getSessionsForDay }: TimetableViewProps) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }) as DayOfWeek;
  
  return (
    <Card className="p-5 card-shadow">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
          <Clock className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Weekly Schedule</h3>
          <p className="text-xs text-muted-foreground">Your class timetable</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {DAYS_OF_WEEK.map((day, index) => {
          const sessions = getSessionsForDay(day);
          const isToday = day === today;
          
          return (
            <motion.div
              key={day}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`rounded-lg border transition-colors ${
                isToday ? 'border-primary bg-primary/5' : 'border-border'
              }`}
            >
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isToday ? 'text-primary' : 'text-foreground'}`}>
                      {day.slice(0, 3)}
                    </span>
                    {isToday && (
                      <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                        Today
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {sessions.length} {sessions.length === 1 ? 'class' : 'classes'}
                  </span>
                </div>
                
                {sessions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs"
                        style={{ backgroundColor: `${session.subjectColor}15` }}
                      >
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: session.subjectColor }}
                        />
                        <span className="font-medium text-foreground">{session.subjectName}</span>
                        <span className="text-muted-foreground">
                          {formatTime(session.startTime)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">No classes</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}
