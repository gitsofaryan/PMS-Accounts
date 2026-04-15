'use server'

import { createClient } from '@/utils/supabase/server';
import { trackReturns } from './client';
import { revalidatePath } from 'next/cache';

/**
 * Syncs compliance data from GST Portal for all clients (Mock)
 * In a real app, this would run as a cron job or background worker.
 */
export async function syncAllClientsWithPortal() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !user) {
    return { success: false, error: 'Unauthorized' };
  }

  // 1. Fetch all clients for this user
  const { data: clients, error: clientsError } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', user.id);

  if (clientsError) {
    return { success: false, error: clientsError.message };
  }

  const syncResults = [];

  // 2. Iterate and sync each client
  for (const client of (clients || [])) {
    if (!client.gst_number) continue;

    const fy = '2024-2025';
    const returnsResult = await trackReturns(client.gst_number, fy);

    if (returnsResult.success && returnsResult.data) {
      const returns = returnsResult.data;
      
      // Update tasks in DB based on returns data
      for (const returnData of returns) {
        const { error: taskUpdateError } = await supabase
          .from('tasks')
          .update({
            status: returnData.status === 'Filed' ? 'Completed' : 'Pending',
            meta_data: {
              arn: returnData.arn,
              filing_date: returnData.date_of_filing
            }
          })
          .eq('client_id', client.id)
          .eq('title', returnData.return_type)
          .eq('period', returnData.month_label);
      }

      // Calculate compliance score
      const totalFiled = returns.filter((r: any) => r.status === 'Filed').length;
      const totalExpected = returns.length;
      const score = (totalFiled / totalExpected) * 100;

      // Update client with score and sync time
      await supabase
        .from('clients')
        .update({
          compliance_score: score,
          last_synced_at: new Date().toISOString()
        })
        .eq('id', client.id);
      
      syncResults.push({ client: client.name, score });
    }
  }

  revalidatePath('/');
  return { success: true, data: syncResults };
}

/**
 * Sync a single client (Mock)
 */
export async function syncClientWithPortal(clientId: string) {
  const supabase = await createClient();
  
  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .single();

  if (clientError || !client) {
    return { success: false, error: 'Client not found' };
  }

  const fy = '2024-2025';
  const returnsResult = await trackReturns(client.gst_number, fy);

  if (returnsResult.success && returnsResult.data) {
    const returns = returnsResult.data;

    for (const returnData of returns) {
       await supabase
        .from('tasks')
        .update({
          status: returnData.status === 'Filed' ? 'Completed' : 'Pending',
          meta_data: {
            arn: returnData.arn,
            filing_date: returnData.date_of_filing
          }
        })
        .eq('client_id', client.id)
        .eq('title', returnData.return_type)
        .eq('period', returnData.month_label);
    }

    const totalFiled = returns.filter((r: any) => r.status === 'Filed').length;
    const score = (totalFiled / returns.length) * 100;

    await supabase
      .from('clients')
      .update({
        compliance_score: score,
        last_synced_at: new Date().toISOString()
      })
      .eq('id', client.id);

    revalidatePath('/');
    return { success: true, score };
  }

  return { success: false, error: 'Failed to sync' };
}
