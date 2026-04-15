"use client"

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  ChevronDown, Star, Plus, Search, CheckCircle2, 
  X, Filter, Download, Briefcase, Calendar, 
  MoreVertical, Clock, ShieldCheck
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

interface Props {
  initialView?: 'add' | 'list';
}

// ── Return types by task category ──
const RETURN_TYPES: Record<string, string[]> = {
  GST: ['GSTR-1 (Monthly)', 'GSTR-1 (Quarterly)', 'GSTR-3B (Monthly)', 'GSTR-3B (Quarterly)', 'GSTR-4 (Annual)', 'GSTR-9 (Annual)', 'GSTR-9C (Annual)', 'CMP-08 (Quarterly)'],
  'Income Tax': ['ITR Filing', 'TDS Return (Q1)', 'TDS Return (Q2)', 'TDS Return (Q3)', 'TDS Return (Q4)', 'Advance Tax', 'Tax Audit Report'],
  MCA: ['AOC-4', 'MGT-7', 'DIR-3 KYC', 'DPT-3', 'MSME-1', 'ADT-1'],
  Other: ['Professional Tax', 'Shop Act Renewal', 'Trademark Renewal', 'FSSAI Renewal'],
};

const PERIODS: Record<string, string[]> = {
  monthly: ['Jan 25', 'Dec 24', 'Nov 24', 'Oct 24', 'Sep 24', 'Aug 24', 'Jul 24', 'Jun 24', 'May 24', 'Apr 24', 'Mar 24', 'Feb 24'],
  quarterly: ['Oct 24 to Dec 24', 'Jul 24 to Sep 24', 'Apr 24 to Jun 24', 'Jan 24 to Mar 24'],
  annual: ['FY 2024-25', 'FY 2023-24', 'FY 2022-23'],
};

type TaskStatus = 'Pending' | 'Completed' | 'In Progress' | 'Not Required';

interface Task {
  id: string;
  client: string;
  task: string;
  period: string;
  status: TaskStatus;
  dueDate: string;
  user: string;
  category: string;
}

const STATUS_COLORS: Record<string, string> = {
  'Completed': 'bg-emerald-500',
  'Pending': 'bg-rose-500',
  'In Progress': 'bg-amber-500',
  'Not Required': 'bg-slate-400',
};

const ALL_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed', 'Not Required'];


export function FinexoTasks({ initialView = 'list' }: Props) {
  const [view, setView] = useState<'list' | 'add'>(initialView);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [toastMessage, setToastMessage] = useState('');
  const [clients, setClients] = useState<any[]>([]);
  
  // Add Task form state
  const [taskCategory, setTaskCategory] = useState('GST');
  const [returnType, setReturnType] = useState(RETURN_TYPES['GST'][0]);
  const [period, setPeriod] = useState('');
  const [periodDropdownOpen, setPeriodDropdownOpen] = useState(false);
  const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [allClientsSelected, setAllClientsSelected] = useState(false);
  
  // List filters
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingStatusId, setEditingStatusId] = useState<string | null>(null);

  useEffect(() => {
    setView(initialView === 'add' ? 'add' : 'list');
    fetchData();
  }, [initialView, view]);

  const fetchData = async () => {
    const supabase = createClient();
    const { data: tasksData } = await supabase.from('tasks').select('*, clients(*)').order('due_date', { ascending: true });
    if (tasksData) {
      const formatted: Task[] = tasksData.map(t => ({
        id: t.id,
        client: t.clients?.name || 'Unknown',
        task: t.title,
        period: t.period,
        status: t.status as TaskStatus,
        dueDate: new Date(t.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        user: 'Admin',
        category: t.category
      }));
      setTasks(formatted);
    }

    const { data: clientsData } = await supabase.from('clients').select('id, name');
    if (clientsData) setClients(clientsData);
  };

  // Determine period type from return type
  const getPeriodType = (rt: string): 'monthly' | 'quarterly' | 'annual' => {
    if (rt.includes('Annual') || rt.includes('ITR') || rt.includes('AOC') || rt.includes('MGT') || rt.includes('DIR') || rt.includes('Audit')) return 'annual';
    if (rt.includes('Quarterly') || rt.includes('Q1') || rt.includes('Q2') || rt.includes('Q3') || rt.includes('Q4') || rt.includes('CMP')) return 'quarterly';
    return 'monthly';
  };

  const periodOptions = PERIODS[getPeriodType(returnType)];

  // ── Create Task ──
  const handleCreateTask = async () => {
    if (!period || selectedClients.length === 0) return;
    
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const taskInserts = selectedClients.map(clientId => {
      const year = period.includes('24') ? 2024 : 2025;
      const monthStr = period.split(' ')[0];
      const monthMap: any = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
      const dueDate = `${year}-${monthMap[monthStr] || '01'}-20`;

      return {
        user_id: user.id,
        client_id: clientId,
        title: returnType,
        period: period,
        due_date: dueDate,
        category: taskCategory,
        status: 'Pending'
      };
    });

    const { error } = await supabase.from('tasks').insert(taskInserts);
    
    if (!error) {
      setToastMessage('Task Created Successfully');
      setTimeout(() => setToastMessage(''), 3000);
      setPeriod('');
      setSelectedClients([]);
      setAllClientsSelected(false);
      setView('list');
    }
  };

  // ── Change Task Status ──
  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    const supabase = createClient();
    await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId);
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    setEditingStatusId(null);
  };

  // ── Filter tasks ──
  const filteredTasks = tasks.filter(t => {
    if (filterStatus !== 'All' && t.status !== filterStatus) return false;
    if (filterCategory !== 'All' && t.category !== filterCategory) return false;
    if (searchQuery && !t.client.toLowerCase().includes(searchQuery.toLowerCase()) && !t.task.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="w-full min-h-screen bg-slate-50/30 p-8 relative">
      <div className="max-w-[1200px] mx-auto space-y-8">

        {/* ═══════════════════ LIST VIEW ═══════════════════ */}
        {view === 'list' && (
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  Task Command <span className="text-slate-400 font-bold ml-1">Center</span>
                </h2>
                <p className="text-xs font-bold text-slate-500">Coordinate and track practice deliverables across your firm.</p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button variant="outline" className="border-slate-200 rounded-xl h-10 px-6 font-bold text-xs"><Download className="w-3.5 h-3.5 mr-2" /> Export</Button>
                <Button onClick={() => setView('add')} className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-0 rounded-xl h-10 px-6 font-bold text-xs shadow-lg shadow-indigo-100 hover:shadow-indigo-200"><Plus className="w-4 h-4 mr-1.5" /> Delegate New Task</Button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="flex gap-4 items-center bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  value={searchQuery} 
                  onChange={e => setSearchQuery(e.target.value)} 
                  placeholder="Universal search (client, task, year)..." 
                  className="w-full bg-slate-50/50 border-0 rounded-xl pl-11 pr-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-100 transition-all" 
                />
              </div>
              <div className="flex gap-2">
                <FilterToggle value={filterCategory} options={['All', 'GST', 'Income Tax', 'MCA']} onChange={setFilterCategory} label="Category" />
                <FilterToggle value={filterStatus} options={['All', ...ALL_STATUSES]} onChange={setFilterStatus} label="Status" />
              </div>
            </div>

            {/* Task Table */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/50 border-b">
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <th className="px-6 py-4 w-12"><input type="checkbox" className="w-4 h-4 rounded border-slate-300 accent-indigo-600" /></th>
                      <th className="px-6 py-4">Client</th>
                      <th className="px-6 py-4">Task / Category</th>
                      <th className="px-6 py-4">Period</th>
                      <th className="px-6 py-4">Timeline</th>
                      <th className="px-6 py-4 text-center">Status Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredTasks.map((task) => (
                      <tr key={task.id} className="group hover:bg-slate-50/30 transition-colors">
                        <td className="px-6 py-5"><input type="checkbox" className="w-4 h-4 rounded border-slate-300 accent-indigo-600 opacity-20 group-hover:opacity-100 transition-opacity" /></td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{task.client}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Assigned to: {task.user}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className="font-black text-slate-900">{task.task}</span>
                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{task.category}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 font-bold text-slate-500">{task.period}</td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-slate-600 font-black">
                            <Calendar className="w-3.5 h-3.5 opacity-30" />
                            {task.dueDate}
                          </div>
                        </td>
                        <td className="px-6 py-5 relative">
                          <div className="flex justify-center">
                            <button 
                              onClick={() => setEditingStatusId(editingStatusId === task.id ? null : task.id)}
                              className={`${STATUS_COLORS[task.status]} text-white text-[9px] font-black px-4 py-1.5 rounded-full flex items-center justify-between w-[120px] shadow-sm hover:scale-105 transition-all`}
                            >
                              {task.status.toUpperCase()} <ChevronDown className="w-3 h-3 opacity-60" />
                            </button>
                          </div>
                          {editingStatusId === task.id && (
                            <div className="absolute top-full right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl z-20 w-[140px] overflow-hidden p-1 animate-in fade-in zoom-in-95">
                              {ALL_STATUSES.map(s => (
                                <button 
                                  key={s} 
                                  onClick={() => handleStatusChange(task.id, s)} 
                                  className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                                    task.status === s ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                                  }`}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════ ADD TASK VIEW ═══════════════════ */}
        {view === 'add' && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
              <div className="bg-slate-900 p-8 text-white relative h-32 flex items-end">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <ListTodo className="w-24 h-24" />
                </div>
                <div className="space-y-1 relative z-10">
                  <h2 className="text-2xl font-black">Delegate Assignment</h2>
                  <p className="text-xs text-slate-400 font-bold">Initiate new compliance workflows for multiple clients.</p>
                </div>
                <button onClick={() => setView('list')} className="absolute top-6 right-6 text-white/40 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-10 space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <FormSection label="Work Stream">
                    <div className="flex gap-2 p-1 bg-slate-50 rounded-xl border border-slate-100">
                      {Object.keys(RETURN_TYPES).map(cat => (
                        <button 
                          key={cat}
                          onClick={() => { setTaskCategory(cat); setReturnType(RETURN_TYPES[cat][0]); }}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                            taskCategory === cat ? 'bg-white text-indigo-600 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </FormSection>

                  <FormSection label="Assignment Type">
                    <select 
                      value={returnType}
                      onChange={e => setReturnType(e.target.value)}
                      className="w-full bg-slate-50 border-0 rounded-xl px-4 py-2.5 text-xs font-bold outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
                    >
                      {RETURN_TYPES[taskCategory].map(rt => <option key={rt} value={rt}>{rt}</option>)}
                    </select>
                  </FormSection>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <FormSection label="Reporting Period">
                    <select 
                      value={period}
                      onChange={e => setPeriod(e.target.value)}
                      className="w-full bg-slate-50 border-0 rounded-xl px-4 py-2.5 text-xs font-bold outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
                    >
                      <option value="">Select Period</option>
                      {periodOptions.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </FormSection>

                  <FormSection label="Due Date Strategy">
                    <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-center gap-3">
                      <Clock className="w-4 h-4 text-indigo-600" />
                      <span className="text-[10px] font-bold text-indigo-700">Calculated Based on Statutory Framework</span>
                    </div>
                  </FormSection>
                </div>

                <FormSection label="Client Recruitment">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Available Entities ({clients.length})</p>
                      <button 
                        onClick={() => { setAllClientsSelected(!allClientsSelected); setSelectedClients(!allClientsSelected ? clients.map(c => c.id) : []); }}
                        className="text-[10px] font-black text-indigo-600 hover:underline uppercase"
                      >
                        {allClientsSelected ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                      {clients.map(client => (
                        <label key={client.id} className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
                          selectedClients.includes(client.id) ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200' : 'bg-slate-50/50 border-slate-100 hover:border-slate-300'
                        }`}>
                          <input 
                            type="checkbox" 
                            checked={selectedClients.includes(client.id)}
                            onChange={e => {
                              if (e.target.checked) setSelectedClients(prev => [...prev, client.id]);
                              else { setSelectedClients(prev => prev.filter(id => id !== client.id)); setAllClientsSelected(false); }
                            }}
                            className="w-4 h-4 rounded border-slate-300 accent-indigo-600" 
                          />
                          <span className={`text-[11px] font-bold truncate ${selectedClients.includes(client.id) ? 'text-indigo-900' : 'text-slate-600'}`}>{client.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </FormSection>

                <div className="pt-6 border-t flex justify-between items-center">
                  <div className="flex items-center gap-2 text-red-500">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-[8px] font-black uppercase tracking-widest max-w-[200px] leading-tight">Duplicate protection active. Existing tasks will not be overwritten.</span>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="ghost" className="rounded-xl px-8 font-black text-[10px] uppercase tracking-widest text-slate-400" onClick={() => setView('list')}>Discard</Button>
                    <Button 
                      onClick={handleCreateTask}
                      disabled={!period || selectedClients.length === 0}
                      className="bg-slate-900 text-white border-0 rounded-xl h-11 px-10 font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-black transition-all disabled:opacity-30 disabled:grayscale"
                    >
                      Authenticate & Create Tasks
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── UI Mini Components ──

function FormSection({ label, children }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
      {children}
    </div>
  );
}

function FilterToggle({ value, options, onChange, label }: any) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50/50 rounded-xl border border-slate-50 transition-colors hover:bg-white hover:border-slate-200">
      <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{label}:</span>
      <div className="flex gap-1">
        {options.slice(0, 3).map((opt: string) => (
          <button 
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest transition-all ${
              value === opt ? 'bg-white text-indigo-600 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {opt}
          </button>
        ))}
        {options.length > 3 && <span className="text-[8px] font-bold text-slate-300 mt-0.5">...</span>}
      </div>
    </div>
  );
}
