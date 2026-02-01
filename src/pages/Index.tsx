import { motion } from 'framer-motion';
import { useAttendance } from '@/hooks/useAttendance';
import { Header } from '@/components/Header';
import { StatsOverview } from '@/components/StatsOverview';
import { SubjectCard } from '@/components/SubjectCard';
import { TargetSelector } from '@/components/TargetSelector';
import { TimetableView } from '@/components/TimetableView';
import { AttendanceChart } from '@/components/AttendanceChart';
import { AddSubjectDialog } from '@/components/AddSubjectDialog';
import { toast } from 'sonner';

const Index = () => {
  const {
    subjects,
    settings,
    subjectStats,
    overallAttendance,
    totalBunkable,
    addSubject,
    markAttendance,
    updateTargetPercentage,
    getSessionsForDay,
  } = useAttendance();

  const handleMarkAttended = (subjectId: string, subjectName: string) => {
    markAttendance(subjectId, true);
    toast.success(`Marked as attended`, {
      description: subjectName,
    });
  };

  const handleMarkMissed = (subjectId: string, subjectName: string) => {
    markAttendance(subjectId, false);
    toast.error(`Marked as missed`, {
      description: subjectName,
    });
  };

  const handleAddSubject = (
    name: string, 
    code: string, 
    credits: number, 
    sessions: Parameters<typeof addSubject>[3]
  ) => {
    addSubject(name, code, credits, sessions);
    toast.success('Subject added!', {
      description: `${name} (${code}) has been added to your timetable.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        overallAttendance={overallAttendance}
        totalBunkable={totalBunkable}
        targetPercentage={settings.targetPercentage}
      />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-8"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Your Attendance, <span className="text-gradient">Simplified</span>
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Track your classes, plan your bunks, and maintain your target attendance effortlessly.
          </p>
        </motion.section>

        {/* Stats Overview */}
        <StatsOverview 
          overallAttendance={overallAttendance}
          totalBunkable={totalBunkable}
          targetPercentage={settings.targetPercentage}
          totalSubjects={subjects.length}
        />

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Subject Cards */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-foreground">Your Subjects</h3>
                <p className="text-sm text-muted-foreground">Track attendance for each subject</p>
              </div>
              <AddSubjectDialog onAdd={handleAddSubject} />
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {subjectStats.map((stats, index) => (
                <motion.div
                  key={stats.subject.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <SubjectCard
                    stats={stats}
                    targetPercentage={settings.targetPercentage}
                    onMarkAttended={() => handleMarkAttended(stats.subject.id, stats.subject.name)}
                    onMarkMissed={() => handleMarkMissed(stats.subject.id, stats.subject.name)}
                  />
                </motion.div>
              ))}
            </div>

            {/* Chart */}
            <AttendanceChart 
              subjectStats={subjectStats}
              targetPercentage={settings.targetPercentage}
            />
          </div>

          {/* Right Column - Controls & Timetable */}
          <div className="space-y-6">
            <TargetSelector 
              value={settings.targetPercentage}
              onChange={updateTargetPercentage}
            />
            
            <TimetableView getSessionsForDay={getSessionsForDay} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Attendify — Smart Attendance Planner for Students</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
