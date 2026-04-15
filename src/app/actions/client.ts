'use server'

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

// ──────────────────────────────────────────────────────────────────
// GST API INTEGRATION
// We call our internal mock API routes to simulate official GST APIs.
// ──────────────────────────────────────────────────────────────────

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

const STATE_NAMES: Record<string, string> = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
  '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi',
  '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar',
  '19': 'West Bengal', '22': 'Chhattisgarh', '24': 'Gujarat',
  '27': 'Maharashtra', '29': 'Karnataka', '32': 'Kerala',
  '33': 'Tamil Nadu', '36': 'Telangana', '37': 'Andhra Pradesh',
};

const KNOWN_TAXPAYERS: Record<string, any> = {
  '22AAAAA0000A1Z5': {
    gstin: "22AAAAA0000A1Z5", lgnm: "ACME INDUSTRIES LTD", tradeNam: "ACME INDUSTRIES",
    stateCode: "22", stateName: "Chhattisgarh", sts: "Active", dty: "Regular",
    ctb: "Private Limited Company", pan: "AAAAA0000A", rgdt: "01/07/2017",
    einvoiceStatus: "No", nba: ["Factory / Manufacturing", "Wholesale Business"],
    addr: "42, Station Road, Raipur, Chhattisgarh - 492001"
  },
  '29AJIPA1572ER2M': {
    gstin: "29AJIPA1572ER2M", lgnm: "ANGAD JASBIRSINGH ARORA", tradeNam: "ARORA ENTERPRISES",
    stateCode: "29", stateName: "Karnataka", sts: "Active", dty: "Regular",
    ctb: "Proprietorship", pan: "AJIPA1572E", rgdt: "19/03/2018",
    einvoiceStatus: "Yes", nba: ["Office / Sale Office", "Retail Business"],
    addr: "18, Prestige Towers, 80 Feet Road, Koramangala, Bengaluru - 560034"
  },
  '05ABNTY3290P8ZA': {
    gstin: "05ABNTY3290P8ZA", lgnm: "MS CORPORATION", tradeNam: "ALTON PLASTIC PRIVATE LTD",
    stateCode: "05", stateName: "Uttarakhand", sts: "Provisional", dty: "Regular",
    ctb: "Foreign LLP", pan: "ABNTY3290P", rgdt: "05/05/2017",
    einvoiceStatus: "Yes", nba: ["Bonded Warehouse", "Factory / Manufacturing"],
    addr: "5, Katgara House, 15 L Jagmohandas Marg, Malabar Hill - 400006"
  },
  '08ADIPA5715B1Z3': {
    gstin: "08ADIPA5715B1Z3", lgnm: "DEEPAK KUMAR SHARMA", tradeNam: "SHARMA TRADERS",
    stateCode: "08", stateName: "Rajasthan", sts: "Active", dty: "Regular",
    ctb: "Proprietorship", pan: "ADIPA5715B", rgdt: "01/07/2017",
    einvoiceStatus: "No", nba: ["Office / Sale Office", "Retail Business"],
    addr: "110, New Atish Market, Mansarovar, Jaipur - 302020"
  },
  '27AAPFU0939F1ZV': {
    gstin: "27AAPFU0939F1ZV", lgnm: "ULTRATECH CEMENT LIMITED", tradeNam: "ULTRATECH CEMENT",
    stateCode: "27", stateName: "Maharashtra", sts: "Active", dty: "Regular",
    ctb: "Public Limited Company", pan: "AAPFU0939F", rgdt: "01/07/2017",
    einvoiceStatus: "Yes", nba: ["Factory / Manufacturing", "Wholesale Business"],
    addr: "B Wing, Ahura Centre, Mahakali Caves Road, Andheri East, Mumbai - 400093"
  },
  '33AABCT1332L1ZZ': {
    gstin: "33AABCT1332L1ZZ", lgnm: "TATA CONSULTANCY SERVICES LIMITED", tradeNam: "TCS",
    stateCode: "33", stateName: "Tamil Nadu", sts: "Active", dty: "Regular",
    ctb: "Public Limited Company", pan: "AABCT1332L", rgdt: "01/07/2017",
    einvoiceStatus: "Yes", nba: ["IT / ITES", "Office / Sale Office"],
    addr: "Olympia Technology Park, Guindy, Chennai - 600032"
  },
  '07AAACI1681G1Z7': {
    gstin: "07AAACI1681G1Z7", lgnm: "INFOSYS LIMITED", tradeNam: "INFOSYS",
    stateCode: "07", stateName: "Delhi", sts: "Active", dty: "Regular",
    ctb: "Public Limited Company", pan: "AAACI1681G", rgdt: "01/07/2017",
    einvoiceStatus: "Yes", nba: ["IT / ITES"],
    addr: "Plot 44, Electronics City, Hosur Road, Bengaluru - 560100"
  },
};

/**
 * Search Taxpayer - mirrors GST API v1.3 /commonapi/v1.3/search
 * Returns full taxpayer profile with legal name, trade name, address, etc.
 */
export async function searchTaxpayer(gstin: string) {
  try {
    if (!gstin || gstin.length < 15) {
      return { success: false, error: "Invalid GSTIN / UID", errorCode: "SWEB9035" };
    }

    const res = await fetch(`${BASE_URL}/api/gst/search?gstin=${gstin}`);
    const data = await res.json();

    if (!res.ok) {
      return { success: false, error: data.error?.message || "API Error" };
    }

    // Map API response to our common format
    return {
      success: true,
      data: {
        gstin: data.gstin,
        lgnm: data.lgnm,
        tradeNam: data.tradeNam,
        stateCode: data.gstin.substring(0, 2),
        stateName: data.pradr?.addr?.stcd || "Unknown",
        sts: data.sts,
        dty: data.dty,
        ctb: data.ctb,
        pan: data.gstin.substring(2, 12),
        rgdt: data.rgdt,
        einvoiceStatus: data.einvoiceStatus,
        nba: data.nba,
        addr: `${data.pradr?.addr?.bno || ''} ${data.pradr?.addr?.bnm || ''} ${data.pradr?.addr?.loc || ''} ${data.pradr?.addr?.stcd || ''}`.trim()
      }
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Updated Online Verification - mirrors GST API v1.0 /commonapi/v1.0/tpaddtlstatus
 * Returns quick verification with PAN, business nature, reg start date
 */
export async function verifyGstin(gstin: string) {
  try {
    if (!gstin || gstin.length < 15) {
      return { success: false, error: "Invalid GSTIN / UID" };
    }
    const res = await fetch(`${BASE_URL}/api/gst/tpstatus?gstin=${gstin}`);
    const data = await res.json();

    if (!res.ok) return { success: false, error: "API Error" };

    return {
      success: true,
      data: {
        gstin: data.gstin,
        status: data.sts,
        legalName: data.lgnm,
        regStartDate: data.rgdt
      }
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * View and Track Returns - mirrors GST API v1.0 /commonapi/v1.0/returns
 * Returns monthly filing status for GSTR-1 and GSTR-3B
 */
export async function trackReturns(gstin: string, fy: string) {
  try {
    if (!gstin || !fy) {
      return { success: false, error: "Missing: gstin and fy required" };
    }
    const res = await fetch(`${BASE_URL}/api/gst/returns?gstin=${gstin}&fy=${fy}`);
    const data = await res.json();
    
    if (!res.ok) return { success: false, error: "API Error" };

    // Format for easier consumption
    const formatted = data.EFiledlist.map((r: any) => ({
      return_type: r.rtntype,
      tax_period: r.ret_period,
      month_label: r.ret_period,
      date_of_filing: r.dof,
      status: r.status,
      arn: r.arn
    }));

    return { success: true, data: formatted, gstin, fy };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Get QRMP Preference - mirrors GST API /commonapi/v1.0/returns?action=GETPREF
 */
export async function getQrmpPreference(gstin: string, fy: string) {
  try {
    if (!gstin || !fy) {
      return { success: false, error: "Missing: gstin and fy required" };
    }
    const hash = gstin.charCodeAt(2) + gstin.charCodeAt(3);
    const isQ = hash % 3 === 0;
    return {
      success: true,
      data: [
        { quarter: "Q1", preference: isQ ? "Q" : "M" },
        { quarter: "Q2", preference: isQ ? "Q" : "M" },
        { quarter: "Q3", preference: "Q" },
        { quarter: "Q4", preference: "Q" },
      ]
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Generate recurring tasks for a new client (GSTR-1, GSTR-3B)
 */
async function generateRecurringTasks(supabase: any, client: any, userId: string) {
  const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const startYear = 2024;
  const tasks: any[] = [];

  const isComposition = client.type === 'Composition';
  
  if (isComposition) {
    // CMP-08 Quarterly
    for (let q = 1; q <= 4; q++) {
      const year = q <= 3 ? startYear : startYear + 1;
      const quarter = `Q${q} ${year}`;
      const dueDate = q === 1 ? `${startYear}-07-18` : q === 2 ? `${startYear}-10-18` : q === 3 ? `${startYear+1}-01-18` : `${startYear+1}-04-18`;
      
      tasks.push({
        user_id: userId,
        client_id: client.id,
        title: 'CMP-08',
        period: quarter,
        due_date: dueDate,
        category: 'GST',
        status: 'Pending'
      });
    }
    // GSTR-4 Annual
    tasks.push({
      user_id: userId,
      client_id: client.id,
      title: 'GSTR-4 (Annual)',
      period: `FY ${startYear}-${startYear + 1}`,
      due_date: `${startYear + 1}-04-30`,
      category: 'GST',
      status: 'Pending'
    });
  } else {
    // Regular: GSTR-1 & GSTR-3B Monthly
    for (let m = 0; m < 12; m++) {
      const year = m < 9 ? startYear : startYear + 1;
      const month = ((m + 4) % 12) || 12;
      const monthLabel = `${MONTHS[m]} ${year}`;
      
      // GSTR-1 Due 11th
      tasks.push({
        user_id: userId,
        client_id: client.id,
        title: 'GSTR-1',
        period: monthLabel,
        due_date: `${year}-${String(month).padStart(2, '0')}-11`,
        category: 'GST',
        status: 'Pending'
      });

      // GSTR-3B Due 20th
      tasks.push({
        user_id: userId,
        client_id: client.id,
        title: 'GSTR-3B',
        period: monthLabel,
        due_date: `${year}-${String(month).padStart(2, '0')}-20`,
        category: 'GST',
        status: 'Pending'
      });
    }
  }

  const { error } = await supabase.from('tasks').insert(tasks);
  if (error) console.error('Error generating tasks:', error);
}

/**
 * Add client to Supabase
 */
export async function addClient(clientData: {
  gstin: string;
  legalName: string;
  tradeName: string;
  type: string;
  state: string;
  address: string;
  regDate: string;
  pan: string;
}) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  // In dev mode without auth, allow mock saving
  if (authError || !user) {
    // For development - just return success with the data
    return { success: true, data: { id: `mock-${Date.now()}`, ...clientData }, mock: true };
  }

  const { data, error } = await supabase
    .from('clients')
    .insert([{
      user_id: user.id,
      name: clientData.legalName,
      trade_name: clientData.tradeName,
      gst_number: clientData.gstin,
      pan: clientData.pan,
      state: clientData.state,
      address: clientData.address,
      registration_date: clientData.regDate,
      type: clientData.type || 'Regular',
      status: 'Active'
    }])
    .select();

  if (error) {
    return { success: false, error: error.message };
  }

  const client = data[0];
  
  // Automatically generate tasks for this client
  await generateRecurringTasks(supabase, client, user.id);

  revalidatePath('/');
  return { success: true, data: client };
}

/**
 * Dashboard Summary Data
 */
export async function getDashboardSummary() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized' };

  const { data: clients } = await supabase.from('clients').select('id, name, compliance_score, last_synced_at').limit(5);
  const { count: totalClients } = await supabase.from('clients').select('*', { count: 'exact', head: true });
  const { count: pendingTasks } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'Pending');
  const { count: overdueTasks } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).lt('due_date', new Date().toISOString()).eq('status', 'Pending');

  return { 
    success: true, 
    data: {
      stats: { totalClients, pendingTasks, overdueTasks },
      compliance: clients || []
    } 
  };
}

/**
 * DSC Records
 */
export async function getDSCRecords() {
  const supabase = await createClient();
  const { data: dsc } = await supabase.from('dsc_records').select('*, clients(name)');
  return { success: true, data: dsc || [] };
}

/**
 * Seeds the database with demo data for testing
 */
export async function seedDemoData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized' };

  // 1. Add Demo Clients
  const demoClients = [
    { user_id: user.id, name: 'Acme Industries Ltd', trade_name: 'Acme GST', gst_number: '27AAAAA0000A1Z5', pan: 'AAAAA0000A', state: 'Maharashtra', compliance_score: 95.5 },
    { user_id: user.id, name: '909 Solutions', trade_name: '909 Digital', gst_number: '07BBBBB1111B1Z2', pan: 'BBBBB1111B', state: 'Delhi', compliance_score: 82.0 },
    { user_id: user.id, name: 'Sharma Traders', trade_name: 'Sharma & Sons', gst_number: '09CCCCC2222C1Z3', pan: 'CCCCC2222C', state: 'Uttar Pradesh', compliance_score: 100.0 },
    { user_id: user.id, name: 'UltraTech Cement Ltd', trade_name: 'UltraTech', gst_number: '24DDDDD3333D1Z4', pan: 'DDDDD3333D', state: 'Gujarat', compliance_score: 65.0 },
    { user_id: user.id, name: 'Infosys Ltd', trade_name: 'Infosys GST', gst_number: '29EEEEE4444E1Z6', pan: 'EEEEE4444E', state: 'Karnataka', compliance_score: 88.5 }
  ];

  const { data: insertedClients, error: clientsError } = await supabase.from('clients').insert(demoClients).select();
  if (clientsError) return { success: false, error: clientsError.message };

  // 2. Add Demo Tasks for each client
  const taskCategories = ['GST', 'Income Tax', 'MCA'];
  const taskInserts: any[] = [];
  
  insertedClients.forEach(client => {
    // Current Period GST Tasks
    taskInserts.push({
      user_id: user.id,
      client_id: client.id,
      title: 'GSTR-1 Monthly',
      period: 'Jan 2025',
      category: 'GST',
      status: Math.random() > 0.5 ? 'Completed' : 'Pending',
      due_date: '2025-02-11'
    });
    
    // Income Tax tasks
    taskInserts.push({
      user_id: user.id,
      client_id: client.id,
      title: 'ITR Filing',
      period: 'AY 2024-25',
      category: 'Income Tax',
      status: 'Pending',
      due_date: '2025-07-31'
    });

    // MCA tasks for corporate clients
    if (client.name.includes('Ltd')) {
       taskInserts.push({
        user_id: user.id,
        client_id: client.id,
        title: 'AOC-4',
        period: 'FY 2023-24',
        category: 'MCA',
        status: 'Completed',
        due_date: '2024-10-30'
      });
    }
  });

  await supabase.from('tasks').insert(taskInserts);

  // 3. Add Demo Documents
  const docInserts = insertedClients.map(client => ({
    user_id: user.id,
    client_id: client.id,
    name: `GST_Registration_${client.name.replace(/\s/g, '_')}.pdf`,
    category: 'Registration',
    file_path: '/mock/docs/registration.pdf'
  }));
  await supabase.from('documents').insert(docInserts);

  // 4. Add Demo DSC Records
  const dscInserts = insertedClients.map(client => ({
    user_id: user.id,
    client_id: client.id,
    person_name: `Director - ${client.name.split(' ')[0]}`,
    expiry_date: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Active'
  }));
  await supabase.from('dsc_records').insert(dscInserts);

  revalidatePath('/');
  return { success: true };
}

/**
 * Documents
 */
export async function getDocuments(clientId?: string) {
  const supabase = await createClient();
  let query = supabase.from('documents').select('*, clients(name)');
  if (clientId) query = query.eq('client_id', clientId);
  const { data } = await query;
  return { success: true, data: data || [] };
}

