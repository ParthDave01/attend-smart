import { motion } from 'framer-motion';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { Target } from 'lucide-react';

interface TargetSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

export function TargetSelector({ value, onChange }: TargetSelectorProps) {
  return (
    <Card className="p-5 card-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Target className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Target Attendance</h3>
          <p className="text-xs text-muted-foreground">Set your attendance goal</p>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Target Percentage</span>
          <motion.span 
            key={value}
            initial={{ scale: 1.2, color: 'hsl(var(--primary))' }}
            animate={{ scale: 1, color: 'hsl(var(--foreground))' }}
            className="text-2xl font-bold"
          >
            {value}%
          </motion.span>
        </div>
        
        <Slider
          value={[value]}
          onValueChange={([newValue]) => onChange(newValue)}
          min={50}
          max={100}
          step={5}
          className="w-full"
        />
        
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
        
        {/* Target presets */}
        <div className="flex gap-2 pt-2">
          {[65, 75, 85].map((preset) => (
            <button
              key={preset}
              onClick={() => onChange(preset)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                value === preset 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {preset}%
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
