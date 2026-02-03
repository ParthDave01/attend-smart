import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAttendance } from '@/hooks/useAttendance';
import { useIsMobile } from '@/hooks/use-mobile';
import { Header } from '@/components/Header';
import { StatsOverview } from '@/components/StatsOverview';
import { SubjectCard } from '@/components/SubjectCard';
import { TargetSelector } from '@/components/TargetSelector';
import { TimetableView } from '@/components/TimetableView';
import { AttendanceChart } from '@/components/AttendanceChart';
import { AddSubjectDialog } from '@/components/AddSubjectDialog';
import { GradesDialog } from '@/components/GradesDialog';
import { MobileNavigation, MobileTab } from '@/components/MobileNavigation';
import { MobileSubjectsView } from '@/components/MobileSubjectsView';
import { MobileStatsView } from '@/components/MobileStatsView';
import { MobileTargetView } from '@/components/MobileTargetView';
import { MobileTimetableView } from '@/components/MobileTimetableView';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const Index = () => {
  const {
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
    updateTargetPercentage,
    getSessionsForDay,
  } = useAttendance();

  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<MobileTab>('subjects');
  const [gradesSubject, setGradesSubject] = useState<{
    id: string;
    name: string;
    color: string;
  } | null>(null);

  const handleMarkAttended = async (subjectId: string, subjectName: string) => {
    const success = await markAttendance(subjectId, true);
    if (success) {
      toast.success(`Marked as attended`, {
        description: subjectName,
      });
    }
  };

  const handleMarkMissed = async (subjectId: string, subjectName: string) => {
    const success = await markAttendance(subjectId, false);
    if (success) {
      toast.error(`Marked as missed`, {
        description: subjectName,
      });
    }
  };

  const handleAddSubject = async (
    name: string, 
    code: string, 
    credits: number, 
    sessions: Parameters<typeof addSubject>[3]
  ) => {
    const result = await addSubject(name, code, credits, sessions);
    if (result) {
      toast.success('Subject added!', {
        description: `${name} (${code}) has been added to your timetable.`,
      });
    }
  };

  const handleUpdateSubject = async (subjectId: string, updates: { name?: string; code?: string }) => {
    const success = await updateSubject(subjectId, updates);
    if (success) {
      toast.success('Subject updated!');
    }
    return success;
  };

  const handleDeleteSubject = async (subjectId: string, subjectName: string) => {
    const success = await removeSubject(subjectId);
    if (success) {
      toast.success('Subject deleted', {
        description: `${subjectName} has been removed.`,
      });
    }
    return success;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background flex flex-col pb-20">
        <Header 
          overallAttendance={overallAttendance}
          totalBunkable={totalBunkable}
          targetPercentage={settings.targetPercentage}
        />
        
        <main className="container mx-auto px-4 py-6 flex-1">
          {activeTab === 'subjects' && (
            <MobileSubjectsView
              subjectStats={subjectStats}
              targetPercentage={settings.targetPercentage}
              onMarkAttended={handleMarkAttended}
              onMarkMissed={handleMarkMissed}
              onUpdate={handleUpdateSubject}
              onDelete={handleDeleteSubject}
              onViewGrades={setGradesSubject}
              onAddSubject={handleAddSubject}
            />
          )}
          
          {activeTab === 'stats' && (
            <MobileStatsView
              overallAttendance={overallAttendance}
              totalBunkable={totalBunkable}
              targetPercentage={settings.targetPercentage}
              totalSubjects={subjects.length}
              subjectStats={subjectStats}
            />
          )}
          
          {activeTab === 'target' && (
            <MobileTargetView
              targetPercentage={settings.targetPercentage}
              onTargetChange={updateTargetPercentage}
            />
          )}
          
          {activeTab === 'timetable' && (
            <MobileTimetableView getSessionsForDay={getSessionsForDay} />
          )}
        </main>

        <MobileNavigation activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Grades Dialog */}
        {gradesSubject && (
          <GradesDialog
            open={!!gradesSubject}
            onOpenChange={(open) => !open && setGradesSubject(null)}
            subjectId={gradesSubject.id}
            subjectName={gradesSubject.name}
            subjectColor={gradesSubject.color}
          />
        )}
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header 
        overallAttendance={overallAttendance}
        totalBunkable={totalBunkable}
        targetPercentage={settings.targetPercentage}
      />
      
      <main className="container mx-auto px-4 py-8 space-y-8 flex-1">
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
            
            {subjects.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 border-2 border-dashed border-border rounded-xl"
              >
                <p className="text-muted-foreground mb-2">No subjects added yet</p>
                <p className="text-sm text-muted-foreground">
                  Click "Add Subject" to start tracking your attendance
                </p>
              </motion.div>
            ) : (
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
                      onUpdate={(updates) => handleUpdateSubject(stats.subject.id, updates)}
                      onDelete={() => handleDeleteSubject(stats.subject.id, stats.subject.name)}
                      onViewGrades={() => setGradesSubject({
                        id: stats.subject.id,
                        name: stats.subject.name,
                        color: stats.subject.color,
                      })}
                    />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Chart */}
            {subjects.length > 0 && (
              <AttendanceChart 
                subjectStats={subjectStats}
                targetPercentage={settings.targetPercentage}
              />
            )}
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
          <p>© 2026 Attendify. All rights reserved.</p>
        </div>
      </footer>

      {/* Grades Dialog */}
      {gradesSubject && (
        <GradesDialog
          open={!!gradesSubject}
          onOpenChange={(open) => !open && setGradesSubject(null)}
          subjectId={gradesSubject.id}
          subjectName={gradesSubject.name}
          subjectColor={gradesSubject.color}
        />
      )}
    </div>
  );
};

export default Index;
