"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, CheckCircle, Clock } from 'lucide-react';

const INITIAL_TASKS = [
  { id: 101, client: 'Acme Corp', clientPhone: '919999999999', title: 'File GSTR-1', status: 'To-Do', due: '2023-11-10' },
  { id: 102, client: 'Internal', clientPhone: '', title: 'Complete Audit Chapter 4', status: 'In Progress', due: '2023-11-05' },
  { id: 103, client: 'Pioneer Services', clientPhone: '918888888888', title: 'ITR filing', status: 'Review', due: '2023-11-15' },
];

export function TaskKanban() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const generateWhatsAppLink = (phone: string, title: string, due: string) => {
    const text = encodeURIComponent(`Hello, gentle reminder that the task "${title}" is due on ${due}. Please provide the necessary data.`);
    return `https://wa.me/${phone}?text=${text}`;
  };

  const handleVerifyGstReturn = async (taskId: number) => {
    // Mock the backend check using the GST Track Returns API
    const res = await fetch(`/api/gst/returns?gstin=27AADCB2230M1Z2&fy=2023-24`);
    const data = await res.json();
    
    // In reality, match the task details with the GST response
    // Here we just mock verify it
    alert("Checked official GST Portal. Status: " + (data?.data?.[0]?.status || "unknown"));
    
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'Completed' } : t));
  }

  return (
    <div className="grid gap-4 md:grid-cols-4 items-start">
      {['To-Do', 'In Progress', 'Review', 'Completed'].map((status) => (
        <Card key={status} className="bg-slate-50/50">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-semibold flex justify-between items-center">
              {status}
              <Badge variant="secondary">{tasks.filter(t => t.status === status).length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pt-3 pb-4 space-y-3">
            {tasks.filter(t => t.status === status).map(t => (
              <Card key={t.id} className="p-3 shadow-sm border bg-white flex flex-col gap-2 relative">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-widest">{t.client}</p>
                    <p className="text-sm font-medium leading-tight mt-1">{t.title}</p>
                  </div>
                </div>
                
                <div className="flex items-center text-xs text-slate-500 mt-1 gap-1">
                  <Clock className="w-3 h-3" /> Due: {t.due}
                </div>

                <div className="flex flex-col gap-2 mt-2 pt-2 border-t">
                  {/* Action Buttons based on context */}
                  {t.clientPhone && status !== 'Completed' && (
                    <a 
                      href={generateWhatsAppLink(t.clientPhone, t.title, t.due)} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center justify-start rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50 hover:text-green-800 h-7 w-full"
                    >
                      <MessageCircle className="w-3 h-3 mr-2" /> Send Reminder
                    </a>
                  )}
                  {status === 'Review' && (
                    <Button onClick={() => handleVerifyGstReturn(t.id)} size="sm" className="h-7 text-xs w-full bg-slate-900">
                      <CheckCircle className="w-3 h-3 mr-2" /> Verify on Portal
                    </Button>
                  )}
                </div>
              </Card>
            ))}
            <Button variant="ghost" className="w-full justify-start text-slate-400 mt-2 text-sm border border-dashed" size="sm">
              + Add Task
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
