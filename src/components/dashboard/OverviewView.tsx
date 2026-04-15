"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ListTodo, Clock, CheckCircle2 } from 'lucide-react';

const MOCK_RECENT_ACT = [
  { id: 1, title: 'File GSTR-1 for Acme Corp', status: 'To-Do', due: '2023-11-10' },
  { id: 2, title: 'ITR filing for Pioneer Services', status: 'Review', due: '2023-11-15' },
];

export function OverviewView() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <ListTodo className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-slate-500">3 due this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Hours Logged</CardTitle>
            <Clock className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45.5h</div>
            <p className="text-xs text-slate-500">+12% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Reviews</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-slate-500">In the last 30 days</p>
          </CardContent>
        </Card>
      </div>

      <h3 className="text-xl font-medium mt-8 mb-4">Recent Activity</h3>
      <Card className="p-4">
        <div className="space-y-4">
          {MOCK_RECENT_ACT.map((task) => (
            <div key={task.id} className="flex items-center justify-between py-2 border-b last:border-0">
              <div>
                <p className="font-medium text-sm">{task.title}</p>
                <p className="text-xs text-slate-500">Due: {task.due}</p>
              </div>
              <Badge variant={task.status === 'Completed' ? 'default' : 'secondary'}>
                {task.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
