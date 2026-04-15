"use client"

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { logStudyTime } from '@/app/actions/time';
import { Play, Square } from 'lucide-react';

export function TimeLogger() {
  const [open, setOpen] = useState(false);
  const [hours, setHours] = useState('');
  const [notes, setNotes] = useState('');
  const [isLogging, setIsLogging] = useState(false);
  
  // Timer State (simulated)
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const handleManualLog = async () => {
    setIsLogging(true);
    // await logStudyTime(null, parseFloat(hours), notes);
    // Simulate successful log
    setTimeout(() => {
      setIsLogging(false);
      setOpen(false);
      setHours('');
      setNotes('');
      alert("Time logged to Diary successfully.");
    }, 500);
  };

  const toggleTimer = () => {
    setIsTimerActive(!isTimerActive);
    // In a real app we'd trigger a precise timer loop or register entry in DB
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)} className="gap-2 bg-blue-600 hover:bg-blue-700">
        <Play className="w-4 h-4" /> Clock In / Log Time
      </Button>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Log Articleship Hours</DialogTitle>
          <DialogDescription>
            Record your study or work hours for your mandatory articleship diary.
          </DialogDescription>
        </DialogHeader>
        
        {/* Live Timer Section */}
        <div className="bg-slate-50 border p-6 rounded-lg text-center space-y-4">
           {isTimerActive ? (
             <div className="text-4xl font-mono text-blue-600 animate-pulse">01:23:45</div>
           ) : (
             <div className="text-4xl font-mono text-slate-300">00:00:00</div>
           )}
           
           <Button 
            variant={isTimerActive ? "destructive" : "default"} 
            className="w-full gap-2"
            onClick={toggleTimer}
           >
             {isTimerActive ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
             {isTimerActive ? "Stop & Save Timer" : "Start Live Timer"}
           </Button>
        </div>

        <div className="relative flex items-center py-4">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase font-medium">Or log manually</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="hours" className="text-right">Hours</Label>
            <Input 
              id="hours" 
              type="number"
              step="0.5"
              placeholder="Ex: 2.5" 
              className="col-span-3" 
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="notes" className="text-right">Notes</Label>
            <Input 
              id="notes" 
              placeholder="Studied Audit Chapter 4" 
              className="col-span-3" 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleManualLog} disabled={isLogging || !hours}>
            {isLogging ? "Saving..." : "Save Manual Entry"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
