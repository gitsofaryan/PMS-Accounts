"use client"

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Search, Filter, Calendar, 
  Clock, AlertTriangle, CheckCircle2, MoreVertical,
  Plus, User
} from 'lucide-react';
import { getDSCRecords } from '@/app/actions/client';

export function DSCManager() {
  const [dscRecords, setDscRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const result = await getDSCRecords();
    if (result.success) setDscRecords(result.data);
    setIsLoading(false);
  };

  const filtered = dscRecords.filter(r => 
    r.person_name.toLowerCase().includes(search.toLowerCase()) || 
    r.clients?.name.toLowerCase().includes(search.toLowerCase())
  );

  const getDaysRemaining = (date: string) => {
    const diff = new Date(date).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="w-full flex-1 overflow-y-auto bg-slate-50/30 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <div className="p-2 bg-emerald-600 rounded-xl shadow-lg shadow-emerald-100">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              DSC Management <span className="text-slate-400 font-bold ml-1">Tracker</span>
            </h2>
            <p className="text-xs font-bold text-slate-500">Track Digital Signature expiry and renewals in real-time.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search person or client..."
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-100 outline-none w-64 shadow-sm"
              />
            </div>
            <button className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95">
              <Plus className="w-4 h-4" /> Add DSC Record
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active DSCs</p>
              <p className="text-2xl font-black text-slate-900">{dscRecords.filter(r => r.status === 'Active').length}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 border-l-4 border-l-amber-500">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expiring Soon</p>
              <p className="text-2xl font-black text-slate-900">{dscRecords.filter(r => getDaysRemaining(r.expiry_date) < 30 && r.status === 'Active').length}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 border-l-4 border-l-red-500">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expired</p>
              <p className="text-2xl font-black text-slate-900">{dscRecords.filter(r => getDaysRemaining(r.expiry_date) <= 0).length}</p>
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4">Client / Person</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Expiry Date</th>
                <th className="px-6 py-4">Days Left</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={5} className="py-20 text-center"><div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mr-2 inline-block"></div> <span className="text-xs font-bold text-slate-400">Loading records...</span></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-20 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">No DSC records found</td></tr>
              ) : filtered.map((record, i) => {
                const days = getDaysRemaining(record.expiry_date);
                return (
                  <tr key={i} className="group hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-slate-800">{record.person_name}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{record.clients?.name}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase border shadow-sm ${
                        record.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                        <Calendar className="w-3.5 h-3.5 opacity-40" />
                        {new Date(record.expiry_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-black ${days < 30 ? 'text-red-600' : 'text-slate-800'}`}>
                          {days > 0 ? `${days} Days` : 'Expired'}
                        </span>
                        <div className="w-16 bg-slate-100 rounded-full h-1 overflow-hidden">
                          <div 
                            className={`h-full ${days < 30 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} 
                            style={{ width: `${Math.min(100, (days / 730) * 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex justify-center gap-2">
                         <button className="p-2 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-emerald-200 hover:text-emerald-600 transition-all">
                           <ShieldCheck className="w-4 h-4" />
                         </button>
                         <button className="p-2 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-slate-300 transition-all">
                           <MoreVertical className="w-4 h-4 text-slate-400" />
                         </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="bg-slate-50/50 p-4 border-t text-center">
             <button className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">View Renewal History</button>
          </div>
        </div>
      </div>
    </div>
  );
}
