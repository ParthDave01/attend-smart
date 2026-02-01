import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DayOfWeek, ClassType, DAYS_OF_WEEK, ClassSession } from '@/types/attendance';

interface AddSubjectDialogProps {
  onAdd: (
    name: string,
    code: string,
    credits: number,
    sessions: Omit<ClassSession, 'id' | 'subjectId'>[]
  ) => void;
}

interface SessionInput {
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  classType: ClassType;
}

export function AddSubjectDialog({ onAdd }: AddSubjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [credits, setCredits] = useState(3);
  const [sessions, setSessions] = useState<SessionInput[]>([
    { day: 'Monday', startTime: '09:00', endTime: '10:00', classType: 'Lecture' }
  ]);

  const addSession = () => {
    setSessions(prev => [
      ...prev,
      { day: 'Monday', startTime: '09:00', endTime: '10:00', classType: 'Lecture' }
    ]);
  };

  const removeSession = (index: number) => {
    setSessions(prev => prev.filter((_, i) => i !== index));
  };

  const updateSession = (index: number, field: keyof SessionInput, value: string) => {
    setSessions(prev => prev.map((session, i) => 
      i === index ? { ...session, [field]: value } : session
    ));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && code && sessions.length > 0) {
      onAdd(name, code, credits, sessions);
      // Reset form
      setName('');
      setCode('');
      setCredits(3);
      setSessions([{ day: 'Monday', startTime: '09:00', endTime: '10:00', classType: 'Lecture' }]);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Add Subject
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Subject</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="name">Subject Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Mathematics"
                required
              />
            </div>
            <div>
              <Label htmlFor="code">Subject Code</Label>
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g., MATH101"
                required
              />
            </div>
            <div>
              <Label htmlFor="credits">Credits</Label>
              <Select value={credits.toString()} onValueChange={(v) => setCredits(Number(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map(c => (
                    <SelectItem key={c} value={c.toString()}>{c} credits</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Sessions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Weekly Sessions</Label>
              <Button type="button" variant="outline" size="sm" onClick={addSession}>
                <Plus className="w-3 h-3 mr-1" />
                Add Session
              </Button>
            </div>
            
            <AnimatePresence mode="popLayout">
              {sessions.map((session, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-end gap-2 mb-3 p-3 bg-secondary/50 rounded-lg"
                >
                  <div className="flex-1">
                    <Label className="text-xs">Day</Label>
                    <Select 
                      value={session.day} 
                      onValueChange={(v) => updateSession(index, 'day', v)}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS_OF_WEEK.map(day => (
                          <SelectItem key={day} value={day}>{day.slice(0, 3)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="w-24">
                    <Label className="text-xs">Start</Label>
                    <Input
                      type="time"
                      value={session.startTime}
                      onChange={(e) => updateSession(index, 'startTime', e.target.value)}
                      className="h-9"
                    />
                  </div>
                  
                  <div className="w-24">
                    <Label className="text-xs">End</Label>
                    <Input
                      type="time"
                      value={session.endTime}
                      onChange={(e) => updateSession(index, 'endTime', e.target.value)}
                      className="h-9"
                    />
                  </div>
                  
                  <div className="w-28">
                    <Label className="text-xs">Type</Label>
                    <Select 
                      value={session.classType} 
                      onValueChange={(v) => updateSession(index, 'classType', v)}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Lecture">Lecture</SelectItem>
                        <SelectItem value="Lab">Lab</SelectItem>
                        <SelectItem value="Tutorial">Tutorial</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {sessions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 text-destructive hover:text-destructive"
                      onClick={() => removeSession(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Add Subject
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
