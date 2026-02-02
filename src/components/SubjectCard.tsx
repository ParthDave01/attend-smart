import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, TrendingUp, TrendingDown, Minus as MinusIcon, MoreVertical, Pencil, Trash2, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { SubjectStats } from '@/types/attendance';
import { getStatusColor, getStatusBgColor } from '@/lib/attendance-utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SubjectCardProps {
  stats: SubjectStats;
  targetPercentage: number;
  onMarkAttended: () => void;
  onMarkMissed: () => void;
  onUpdate?: (updates: { name?: string; code?: string }) => Promise<boolean>;
  onDelete?: () => Promise<boolean>;
  onViewGrades?: () => void;
}

export function SubjectCard({ 
  stats, 
  targetPercentage, 
  onMarkAttended, 
  onMarkMissed,
  onUpdate,
  onDelete,
  onViewGrades,
}: SubjectCardProps) {
  const { subject, currentPercentage, canBunk, status } = stats;
  const isAboveTarget = currentPercentage >= targetPercentage;
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editName, setEditName] = useState(subject.name);
  const [editCode, setEditCode] = useState(subject.code);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const StatusIcon = isAboveTarget ? TrendingUp : currentPercentage > 0 ? TrendingDown : MinusIcon;

  const handleEdit = async () => {
    if (!onUpdate) return;
    setIsSubmitting(true);
    const success = await onUpdate({ name: editName, code: editCode });
    setIsSubmitting(false);
    if (success) {
      setShowEditDialog(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsSubmitting(true);
    const success = await onDelete();
    setIsSubmitting(false);
    if (success) {
      setShowDeleteDialog(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="p-5 card-shadow hover:card-shadow-lg transition-all duration-300 overflow-hidden relative">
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
            
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${getStatusBgColor(status)}`}>
                <StatusIcon className={`w-3 h-3 ${getStatusColor(status)}`} />
                <span className={`text-xs font-medium ${getStatusColor(status)}`}>
                  {currentPercentage.toFixed(0)}%
                </span>
              </div>
              
              {(onUpdate || onDelete || onViewGrades) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onViewGrades && (
                      <DropdownMenuItem onClick={onViewGrades}>
                        <BookOpen className="mr-2 h-4 w-4" />
                        View Grades
                      </DropdownMenuItem>
                    )}
                    {onUpdate && (
                      <DropdownMenuItem onClick={() => {
                        setEditName(subject.name);
                        setEditCode(subject.code);
                        setShowEditDialog(true);
                      }}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Rename
                      </DropdownMenuItem>
                    )}
                    {onDelete && (
                      <DropdownMenuItem 
                        onClick={() => setShowDeleteDialog(true)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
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

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Subject</DialogTitle>
            <DialogDescription>
              Update the name and code for this subject.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Subject Name</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g., Mathematics"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-code">Subject Code</Label>
              <Input
                id="edit-code"
                value={editCode}
                onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                placeholder="e.g., MATH101"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleEdit} disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Subject</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{subject.name}"? This action cannot be undone 
              and will remove all attendance records and grades for this subject.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
