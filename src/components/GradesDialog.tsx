import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Grade {
  id: string;
  assignment_name: string;
  score: number | null;
  max_score: number;
  notes: string | null;
  date: string;
}

interface GradesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
}

export function GradesDialog({ 
  open, 
  onOpenChange, 
  subjectId, 
  subjectName,
  subjectColor 
}: GradesDialogProps) {
  const { user } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGrade, setNewGrade] = useState({
    assignment_name: '',
    score: '',
    max_score: '100',
    notes: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open && subjectId) {
      loadGrades();
    }
  }, [open, subjectId]);

  const loadGrades = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('grades')
        .select('*')
        .eq('subject_id', subjectId)
        .order('date', { ascending: false });

      if (error) throw error;
      setGrades(data || []);
    } catch (error) {
      console.error('Error loading grades:', error);
      toast.error('Failed to load grades');
    } finally {
      setLoading(false);
    }
  };

  const handleAddGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newGrade.assignment_name) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('grades').insert({
        subject_id: subjectId,
        assignment_name: newGrade.assignment_name,
        score: newGrade.score ? parseFloat(newGrade.score) : null,
        max_score: parseFloat(newGrade.max_score) || 100,
        notes: newGrade.notes || null,
        date: newGrade.date,
      });

      if (error) throw error;

      toast.success('Grade added!');
      setNewGrade({
        assignment_name: '',
        score: '',
        max_score: '100',
        notes: '',
        date: format(new Date(), 'yyyy-MM-dd'),
      });
      setShowAddForm(false);
      loadGrades();
    } catch (error) {
      console.error('Error adding grade:', error);
      toast.error('Failed to add grade');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteGrade = async (gradeId: string) => {
    try {
      const { error } = await supabase
        .from('grades')
        .delete()
        .eq('id', gradeId);

      if (error) throw error;

      toast.success('Grade deleted');
      setGrades(prev => prev.filter(g => g.id !== gradeId));
    } catch (error) {
      console.error('Error deleting grade:', error);
      toast.error('Failed to delete grade');
    }
  };

  const averageScore = grades.length > 0
    ? grades
        .filter(g => g.score !== null)
        .reduce((sum, g) => sum + ((g.score! / g.max_score) * 100), 0) / 
        grades.filter(g => g.score !== null).length
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs"
              style={{ backgroundColor: subjectColor }}
            >
              {subjectName.slice(0, 2).toUpperCase()}
            </div>
            {subjectName} — Grades
          </DialogTitle>
        </DialogHeader>

        {/* Average Score Card */}
        {averageScore !== null && (
          <Card className="p-4 bg-secondary/50">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Average Score</span>
              <span className="text-2xl font-bold text-primary">
                {averageScore.toFixed(1)}%
              </span>
            </div>
          </Card>
        )}

        {/* Add Grade Button / Form */}
        {!showAddForm ? (
          <Button onClick={() => setShowAddForm(true)} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add Grade
          </Button>
        ) : (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleAddGrade}
            className="space-y-4 p-4 border rounded-lg bg-card"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="assignment">Assignment Name</Label>
                <Input
                  id="assignment"
                  value={newGrade.assignment_name}
                  onChange={(e) => setNewGrade(prev => ({ ...prev, assignment_name: e.target.value }))}
                  placeholder="e.g., Midterm Exam"
                  required
                />
              </div>
              <div>
                <Label htmlFor="score">Score</Label>
                <Input
                  id="score"
                  type="number"
                  step="0.1"
                  value={newGrade.score}
                  onChange={(e) => setNewGrade(prev => ({ ...prev, score: e.target.value }))}
                  placeholder="e.g., 85"
                />
              </div>
              <div>
                <Label htmlFor="max_score">Max Score</Label>
                <Input
                  id="max_score"
                  type="number"
                  value={newGrade.max_score}
                  onChange={(e) => setNewGrade(prev => ({ ...prev, max_score: e.target.value }))}
                  placeholder="e.g., 100"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={newGrade.date}
                  onChange={(e) => setNewGrade(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={newGrade.notes}
                  onChange={(e) => setNewGrade(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional notes..."
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add Grade'}
              </Button>
            </div>
          </motion.form>
        )}

        {/* Grades Table */}
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : grades.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No grades recorded yet. Add your first grade above!
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assignment</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.map((grade) => (
                  <TableRow key={grade.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{grade.assignment_name}</div>
                        {grade.notes && (
                          <div className="text-xs text-muted-foreground">{grade.notes}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {grade.score !== null ? (
                        <>
                          {grade.score}/{grade.max_score}
                          <span className="text-xs text-muted-foreground ml-1">
                            ({((grade.score / grade.max_score) * 100).toFixed(0)}%)
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(grade.date), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteGrade(grade.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
