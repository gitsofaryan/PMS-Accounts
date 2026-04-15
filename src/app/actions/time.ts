'use server'

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export async function logStudyTime(taskId: string | null, hours: number, notes: string) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized' };

  const insertData: any = {
    user_id: user.id,
    hours_spent: hours,
    notes: notes,
    log_date: new Date().toISOString()
  };

  // Associate to a specific task/job if task id is provided
  if (taskId) {
      insertData.task_id = taskId;
  }

  const { data, error } = await supabase
    .from('time_logs')
    .insert([insertData]);

  if (error) return { success: false, error: error.message };
  
  revalidatePath('/');
  return { success: true, data };
}
