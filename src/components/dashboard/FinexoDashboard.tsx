"use client"

import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, RefreshCw, Filter, AlertCircle, CheckCircle2, 
  CloudLightning, Users, ListTodo, Clock, ShieldCheck, 
  FileText, Briefcase, TrendingUp
} from 'lucide-react';
import { syncAllClientsWithPortal } from '@/app/actions/portal-sync';
import { getDashboardSummary, seedDemoData } from '@/app/actions/client';

export function FinexoDashboard() {
  const [activeTab, setActiveTab] = useState('GST');
  const [summary, setSummary] = useState<any>(null);
  const [refreshTime, setRefreshTime] = useState(new Date().toLocaleString('en-IN', { hour12: true }));
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const result = await getDashboardSummary();
    if (result.success) {
      setSummary(result.data);
    }
    setIsLoading(false);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncStatus('Syncing with GST Portal...');
    const result = await syncAllClientsWithPortal();
    if (result.success) {
      setRefreshTime(new Date().toLocaleString('en-IN', { hour12: true }));
      setSyncStatus('Sync Complete!');
      await loadData();
      setTimeout(() => setSyncStatus(''), 3000);
    } else {
      setSyncStatus('Sync Failed');
    }
    setIsSyncing(false);
  };

  const handleSeed = async () => {
    setIsLoading(true);
    const result = await seedDemoData();
    if (result.success) {
      await loadData();
    } else {
      alert('Error seeding data: ' + result.error);
    }
    setIsLoading(false);
  };
  
  const tabs = ['All Tasks', 'GST', 'Income Tax', 'MCA', 'Other', 'Todo'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50/50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-slate-500 animate-pulse">Loading Premium Dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = summary?.stats || { totalClients: 0, pendingTasks: 0, overdueTasks: 0 };
  const compliance = summary?.compliance || [];

  return (
    <div className="w-full min-h-screen pb-20 bg-gradient-to-br from-slate-50 via-white to-indigo-50/20">
      <div className="max-w-[1250px] mx-auto px-6 py-8 space-y-6 text-slate-800">
        
        {/* ── Premium Header ── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight text-slate-900 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-700">
              Practice Overview
            </h1>
            <div className="flex items-center gap-2">
              <p className="text-[11px] text-slate-500 font-bold flex items-center gap-1.5 px-2 py-0.5 bg-white border rounded-full shadow-sm">
                <Clock className="w-3 h-3 text-indigo-500" />
                Updated {refreshTime}
                <button 
                  onClick={handleSync}
                  disabled={isSyncing}
                  className={`hover:text-indigo-600 transition-colors ${isSyncing ? 'animate-spin' : ''}`}
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                </button>
              </p>
              {syncStatus && <span className="text-[10px] text-indigo-600 font-black animate-pulse uppercase tracking-wider">{syncStatus}</span>}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2 mr-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 shadow-sm overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="user" />
                </div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">+2</div>
            </div>
            <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all active:scale-95">
              + New Client
            </button>
            
            {stats.totalClients === 0 && (
              <button 
                onClick={handleSeed}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 hover:shadow-emerald-300 transition-all active:scale-95 flex items-center gap-2"
              >
                <CloudLightning className="w-4 h-4" /> Seed Demo Data
              </button>
            )}
          </div>
        </div>

        {/* ── KPI Cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard 
            title="Total Clients" 
            value={stats.totalClients} 
            icon={Users} 
            color="indigo" 
            trend="+3.2%"
          />
          <KPICard 
            title="Pending Returns" 
            value={stats.pendingTasks} 
            icon={ListTodo} 
            color="amber" 
            trend="-12%"
          />
          <KPICard 
            title="Compliance Alerts" 
            value={stats.overdueTasks} 
            icon={AlertCircle} 
            color="red" 
            trend="Critcal"
            isAlert
          />
          <KPICard 
            title="Revenue Tracked" 
            value="₹4.2L" 
            icon={TrendingUp} 
            color="emerald" 
            trend="+18%"
          />
        </div>

        {/* ── Main Tab Context ── */}
        <div className="grid lg:grid-cols-3 gap-6 pt-2">
          
          {/* Left Column: Tasks & Status */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden">
              <div className="border-b px-6 pt-4 flex gap-6 overflow-x-auto scrollbar-hide">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 text-xs font-black whitespace-nowrap border-b-2 transition-all ${
                      activeTab === tab 
                        ? 'border-indigo-600 text-slate-900' 
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {tab.toUpperCase()}
                  </button>
                ))}
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1 h-4 bg-indigo-600 rounded-full"></div>
                    Current Filing Cycle
                  </h3>
                  <button className="text-[11px] font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                    Detailed View <Filter className="w-3 h-3" />
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3 first:rounded-l-lg">Client</th>
                        <th className="px-4 py-3">Reporting Period</th>
                        <th className="px-4 py-3 text-center">Status</th>
                        <th className="px-4 py-3 last:rounded-r-lg">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {compliance.length === 0 ? (
                        <tr><td colSpan={4} className="text-center py-12 text-slate-400 font-medium">No active tasks for {activeTab}</td></tr>
                      ) : compliance.map((c: any, i: number) => (
                        <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">{c.name}</span>
                              <span className="text-[10px] text-slate-400 font-medium">Ref: #ID-{c.id.substring(0,4)}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-slate-500 font-semibold">Dec 2024 - Jan 2025</td>
                          <td className="px-4 py-4">
                            <div className="flex justify-center">
                              <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border shadow-sm ${
                                c.compliance_score > 90 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                  : 'bg-amber-50 text-amber-700 border-amber-100'
                              }`}>
                                {c.compliance_score > 90 ? 'HEALTHY' : 'AT RISK'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <button className="w-7 h-7 bg-white border border-slate-100 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm">
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Scorecard & Tools */}
          <div className="space-y-6">
            
            {/* Compliance Health */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl shadow-slate-400/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                <ShieldCheck className="w-32 h-32 text-white" />
              </div>
              
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <CloudLightning className="w-3.5 h-3.5 text-amber-400" /> Compliance Vitality
              </h4>
              
              <div className="space-y-5 relative z-10">
                {compliance.map((client: any, i: number) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-xs font-bold text-slate-100 truncate w-[70%]">{client.name}</span>
                      <span className="text-[10px] font-black text-amber-400">{client.compliance_score}%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ${client.compliance_score > 90 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                        style={{ width: `${client.compliance_score}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-6 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors border border-white/10">
                Full Audit Trail
              </button>
            </div>

            {/* Quick Tools Gradient Card */}
            <div className="bg-gradient-to-br from-indigo-600/90 to-violet-700/95 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200/50 border border-indigo-400/20">
              <h4 className="text-[11px] font-black text-indigo-100 uppercase tracking-widest mb-5">Professional Suite</h4>
              <div className="grid grid-cols-2 gap-3">
                <ToolItem icon={Briefcase} label="Legal Desk" />
                <ToolItem icon={FileText} label="DocVault" />
                <ToolItem icon={RefreshCw} label="GST Sync" />
                <ToolItem icon={Users} label="Client Hub" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── UI Components ──

function KPICard({ title, value, icon: Icon, color, trend, isAlert }: any) {
  const colors: any = {
    indigo: 'from-indigo-50 to-indigo-100/50 border-indigo-100 text-indigo-700',
    amber: 'from-amber-50 to-amber-100/50 border-amber-100 text-amber-700',
    red: 'from-red-50 to-red-100/50 border-red-100 text-red-700',
    emerald: 'from-emerald-50 to-emerald-100/50 border-emerald-100 text-emerald-700',
  };

  return (
    <div className={`bg-white border rounded-3xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group border-slate-100`}>
      <div className={`absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500`}>
        <Icon className="w-16 h-16" />
      </div>
      <div className="flex justify-between items-start mb-2">
        <div className={`p-2.5 rounded-2xl ${
          isAlert ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400'
        } transition-colors group-hover:bg-indigo-600 group-hover:text-white`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg border ${
          trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
          trend.startsWith('-') ? 'bg-amber-50 text-amber-600 border-amber-100' : 
          'bg-red-50 text-red-600 border-red-100'
        }`}>
          {trend}
        </span>
      </div>
      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</h4>
      <div className="text-2xl font-black text-slate-900 mt-1">{value}</div>
    </div>
  );
}

function ToolItem({ icon: Icon, label }: any) {
  return (
    <button className="flex flex-col items-center justify-center gap-2 p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/5 hover:border-white/20 group">
      <Icon className="w-5 h-5 text-indigo-100 group-hover:scale-110 transition-transform" />
      <span className="text-[10px] font-bold text-indigo-50">{label}</span>
    </button>
  );
}
