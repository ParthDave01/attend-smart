import { motion } from 'framer-motion';
import { TargetSelector } from '@/components/TargetSelector';

interface MobileTargetViewProps {
  targetPercentage: number;
  onTargetChange: (value: number) => void;
}

export function MobileTargetView({ targetPercentage, onTargetChange }: MobileTargetViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div>
        <h3 className="text-lg font-semibold text-foreground">Weekly Target</h3>
        <p className="text-xs text-muted-foreground">Set your attendance goal</p>
      </div>
      
      <TargetSelector 
        value={targetPercentage}
        onChange={onTargetChange}
      />

      <div className="p-4 rounded-xl bg-muted/50 border border-border">
        <h4 className="font-medium text-foreground mb-2">💡 Pro Tips</h4>
        <ul className="text-sm text-muted-foreground space-y-2">
          <li>• Most colleges require 75% minimum attendance</li>
          <li>• Set your target slightly higher for buffer</li>
          <li>• "Can Bunk" shows safe classes to skip</li>
        </ul>
      </div>
    </motion.div>
  );
}
