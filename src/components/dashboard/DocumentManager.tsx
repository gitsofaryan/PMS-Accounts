"use client"

import React, { useState, useEffect } from 'react';
import { 
  FileText, Upload, Search, Filter, FolderOpen, 
  MoreVertical, Download, Trash2, Shield, Eye
} from 'lucide-react';
import { getDocuments } from '@/app/actions/client';

export function DocumentManager() {
  const [docs, setDocs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    setIsLoading(true);
    const result = await getDocuments();
    if (result.success) setDocs(result.data);
    setIsLoading(false);
  };

  const filteredDocs = docs.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.clients?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex-1 overflow-y-auto bg-slate-50/30 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100">
                <Shield className="w-5 h-5 text-white" />
              </div>
              DocVault <span className="text-slate-400 font-bold ml-1">DMS</span>
            </h2>
            <p className="text-xs font-bold text-slate-500">Secure enterprise document management for your practice.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search files or clients..."
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-100 outline-none w-64 shadow-sm"
              />
            </div>
            <button className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">
              <Upload className="w-4 h-4" /> Upload Document
            </button>
          </div>
        </div>

        {/* Filters/Tabs */}
        <div className="flex gap-4 border-b">
          {['Recent', 'Registrations', 'Returns', 'Notices', 'Audit Pak'].map((tab, i) => (
            <button 
              key={tab} 
              className={`pb-3 text-xs font-black tracking-widest uppercase transition-all border-b-2 ${
                i === 0 ? 'border-indigo-600 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center gap-4">
             <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
             <p className="text-xs font-bold text-slate-400">Syncing with DocVault...</p>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-20 flex flex-col items-center gap-4">
            <div className="p-5 bg-slate-50 rounded-full">
              <FolderOpen className="w-12 h-12 text-slate-300" />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-bold text-slate-800">No documents found</h3>
              <p className="text-xs font-medium text-slate-400 mt-1">Start by uploading your first client document.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((doc, i) => (
              <div key={i} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
                </div>
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-black text-slate-800 truncate group-hover:text-indigo-600 transition-colors">{doc.name}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{doc.clients?.name}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{doc.category || 'GENERAL'}</span>
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-slate-50 rounded-lg transition-colors group/btn">
                      <Eye className="w-3.5 h-3.5 text-slate-400 group-hover/btn:text-indigo-600" />
                    </button>
                    <button className="p-2 hover:bg-slate-50 rounded-lg transition-colors group/btn">
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover/btn:text-emerald-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
