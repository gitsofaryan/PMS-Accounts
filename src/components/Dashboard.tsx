"use client"

import React, { useState } from 'react';
import { FinexoDashboard } from './dashboard/FinexoDashboard';
import { FinexoAddClient } from './dashboard/FinexoAddClient';
import { FinexoTasks } from './dashboard/FinexoTasks';
import { DocumentManager } from './dashboard/DocumentManager';
import { DSCManager } from './dashboard/DSCManager';
import { 
  Search, Bell, Home, ListTodo, Users, UserCircle2, CheckSquare, 
  Receipt, LogIn, MessageSquare, Settings, BarChart2, HelpCircle, 
  FileClock, ExternalLink, ChevronDown, ChevronRight, Plus, List, X,
  Paperclip, FileEdit, Calendar, Upload, ShieldCheck, Zap
} from 'lucide-react';

const PORTAL_LINKS = [
  { name: 'GST Portal', url: 'https://www.gst.gov.in/', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { name: 'Income Tax', url: 'https://www.incometax.gov.in/', color: 'text-blue-600', bg: 'bg-blue-50' },
  { name: 'TRACES', url: 'https://www.tdscpc.gov.in/', color: 'text-amber-600', bg: 'bg-amber-50' },
  { name: 'ICEGATE', url: 'https://www.icegate.gov.in/', color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

type Route = 'dashboard' | 'tasks-add' | 'tasks-list' | 'clients-add' | 'clients-list' | 'docs' | 'dsc';

export function Dashboard() {
  const [route, setRoute] = useState<Route>('dashboard');
  const [tasksOpen, setTasksOpen] = useState(false);
  const [clientsOpen, setClientsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loginToolOpen, setLoginToolOpen] = useState(false);

  const sidebarSection = route.startsWith('tasks') ? 'tasks' : route.startsWith('clients') ? 'clients' : route;

  return (
    <div className="flex w-full h-screen overflow-hidden bg-[#f1f5f9]">
      {/* ═══════════════════ SIDEBAR ═══════════════════ */}
      <div className="w-[240px] bg-[#1a2234] text-[#8e99b0] flex flex-col flex-shrink-0 z-20 select-none">
        {/* Logo */}
        <div className="h-14 flex items-center px-4 border-b border-white/5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 via-purple-500 to-indigo-600 flex items-center justify-center font-bold text-white text-[9px] mr-2.5 shadow-lg ring-2 ring-white/10">
            S
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-white tracking-tight leading-none">NIDAN PMS</h1>
            <p className="text-[8px] text-indigo-400 font-semibold tracking-widest">CA STUDENT HUB</p>
          </div>
        </div>
        
        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5 text-[13px] font-semibold custom-scrollbar">
          {/* Dashboard */}
          <button 
            onClick={() => { setRoute('dashboard'); setTasksOpen(false); setClientsOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
              route === 'dashboard' ? 'bg-indigo-600/20 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Home className="w-[18px] h-[18px]" /> Dashboard
          </button>
          
          {/* Tasks Section */}
          <div>
            <button 
              onClick={() => { setTasksOpen(!tasksOpen); if (!tasksOpen) setClientsOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-150 ${
                sidebarSection === 'tasks' ? 'bg-indigo-600/20 text-white' : 'hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3"><ListTodo className="w-[18px] h-[18px]" /> Tasks</div>
              {tasksOpen ? <ChevronDown className="w-4 h-4 opacity-60" /> : <ChevronRight className="w-4 h-4 opacity-60" />}
            </button>
            {tasksOpen && (
              <div className="ml-5 pl-4 border-l border-white/10 py-1 space-y-0.5 text-[12px]">
                <button onClick={() => setRoute('tasks-add')} className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 transition-colors ${route === 'tasks-add' ? 'text-indigo-400 bg-indigo-900/30' : 'hover:text-white hover:bg-white/5'}`}>
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                <button onClick={() => setRoute('tasks-list')} className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 transition-colors ${route === 'tasks-list' ? 'text-indigo-400 bg-indigo-900/30' : 'hover:text-white hover:bg-white/5'}`}>
                  <List className="w-3.5 h-3.5" /> List
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                  <Paperclip className="w-3.5 h-3.5" /> Attachments
                </button>
              </div>
            )}
          </div>

          {/* Clients Section */}
          <div>
            <button 
              onClick={() => { setClientsOpen(!clientsOpen); if (!clientsOpen) setTasksOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-150 ${
                sidebarSection === 'clients' ? 'bg-indigo-600/20 text-white' : 'hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3"><Users className="w-[18px] h-[18px]" /> Clients</div>
              {clientsOpen ? <ChevronDown className="w-4 h-4 opacity-60" /> : <ChevronRight className="w-4 h-4 opacity-60" />}
            </button>
            {clientsOpen && (
              <div className="ml-5 pl-4 border-l border-white/10 py-1 space-y-0.5 text-[12px]">
                <button onClick={() => setRoute('clients-add')} className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 transition-colors ${route === 'clients-add' ? 'text-indigo-400 bg-indigo-900/30' : 'hover:text-white hover:bg-white/5'}`}>
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                <button onClick={() => setRoute('clients-list')} className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 transition-colors ${route === 'clients-list' ? 'text-indigo-400 bg-indigo-900/30' : 'hover:text-white hover:bg-white/5'}`}>
                  <List className="w-3.5 h-3.5" /> List
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                  <Upload className="w-3.5 h-3.5" /> Import
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                  <FileEdit className="w-3.5 h-3.5" /> Bulk Edit
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                  <Calendar className="w-3.5 h-3.5" /> QRMP Preference
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                  <Paperclip className="w-3.5 h-3.5" /> Attachments
                </button>
              </div>
            )}
          </div>

          {/* New Management Sections */}
          <button 
            onClick={() => setRoute('docs')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
              route === 'docs' ? 'bg-indigo-600/20 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Receipt className="w-[18px] h-[18px]" /> DocVault (DMS)
          </button>

          <button 
            onClick={() => setRoute('dsc')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
              route === 'dsc' ? 'bg-indigo-600/20 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-[18px] h-[18px]" /> DSC Management
          </button>

          <div className="!my-2 border-t border-white/5"></div>

          {/* Other Menu Items */}
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><UserCircle2 className="w-[18px] h-[18px]" /> Contact Person</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><CheckSquare className="w-[18px] h-[18px]" /> To Do</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><Receipt className="w-[18px] h-[18px]" /> Receipts & Payments</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><LogIn className="w-[18px] h-[18px]" /> Register In/Out</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><MessageSquare className="w-[18px] h-[18px]" /> Bulk Messages</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><Settings className="w-[18px] h-[18px]" /> Settings</button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><BarChart2 className="w-[18px] h-[18px]" /> Reports</button>
          
          <div className="!my-3 border-t border-white/5"></div>
          
          <button className="w-full flex justify-between items-center px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors">
            <span className="flex items-center gap-3"><HelpCircle className="w-[18px] h-[18px]" /> Contact Support</span>
            <ExternalLink className="w-3 h-3 opacity-40" />
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors"><FileClock className="w-[18px] h-[18px]" /> Change Log</button>
          <button className="w-full flex justify-between items-center px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-white transition-colors">
            <span className="flex items-center gap-3"><ExternalLink className="w-[18px] h-[18px]" /> Chrome Extension</span>
            <ExternalLink className="w-3 h-3 opacity-40" />
          </button>
        </nav>
      </div>

      {/* ═══════════════════ MAIN AREA ═══════════════════ */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#f1f5f9]">
        {/* Top Navbar */}
        <header className="bg-white border-b px-5 h-14 flex justify-between items-center z-10 shrink-0 shadow-sm">
          <div className="flex flex-1 items-center gap-4">
            {/* Firm Selector */}
            <div className="border rounded-lg px-3 py-1.5 flex items-center gap-3 text-sm font-semibold cursor-pointer hover:border-indigo-300 transition-colors min-w-[220px]">
              <span className="truncate text-slate-700">Ujjwal Sharma & Company</span>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
            
            {/* Search Bar */}
            <div className="relative flex-1 max-w-[420px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border rounded-lg pl-10 pr-20 py-1.5 text-sm font-medium bg-slate-50/80 focus:bg-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
                placeholder="Search by Name, Trade Name or File No"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-slate-100 border px-1.5 py-0.5 rounded">Ctrl+F</kbd>
            </div>
          </div>

          {/* Right Icons */}
          <div className="flex items-center gap-3 pl-4">
            {/* Finexo Login Tool Trigger */}
            <div className="relative">
              <button 
                onClick={() => setLoginToolOpen(!loginToolOpen)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border ${
                  loginToolOpen 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'
                }`}
              >
                <Zap className={`w-3.5 h-3.5 ${loginToolOpen ? 'fill-white' : 'text-amber-500 fill-amber-500'}`} />
                LOGIN TOOL
              </button>
              
              {loginToolOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-white border shadow-2xl rounded-xl p-3 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b">
                     <h4 className="text-[11px] font-extrabold text-slate-800 flex items-center gap-1.5">
                       <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Portal Quick Login
                     </h4>
                     <button onClick={() => setLoginToolOpen(false)}><X className="w-3 h-3 text-slate-400" /></button>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {PORTAL_LINKS.map(portal => (
                      <a 
                        key={portal.name}
                        href={portal.url}
                        target="_blank"
                        rel="noreferrer"
                        className={`flex items-center justify-between px-3 py-2.5 rounded-lg border border-transparent hover:border-slate-200 ${portal.bg} transition-all group`}
                      >
                        <span className={`text-xs font-bold ${portal.color}`}>{portal.name}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-40 transition-opacity" />
                      </a>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t text-center">
                    <p className="text-[10px] text-slate-400 font-medium">Finexo Auto-Login is active</p>
                  </div>
                </div>
              )}
            </div>

            <div className="w-5 h-5 rounded-full border-2 border-red-500 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform" title="Live recording">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            </div>
            <button className="relative p-2 rounded-full hover:bg-slate-100 transition-colors">
              <Bell className="w-5 h-5 text-slate-500" />
              <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">3</span>
            </button>
            <div className="w-9 h-9 rounded-full bg-slate-700 ml-1 text-white flex items-center justify-center font-bold text-xs cursor-pointer hover:bg-slate-600 transition-colors shadow-sm">
              US
            </div>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {route === 'dashboard' && <FinexoDashboard />}
          {(route === 'clients-add' || route === 'clients-list') && <FinexoAddClient initialView={route === 'clients-list' ? 'list' : 'add'} />}
          {(route === 'tasks-add' || route === 'tasks-list') && <FinexoTasks initialView={route === 'tasks-add' ? 'add' : 'list'} />}
          {route === 'docs' && <DocumentManager />}
          {route === 'dsc' && <DSCManager />}
        </main>
      </div>
    </div>
  );
}
