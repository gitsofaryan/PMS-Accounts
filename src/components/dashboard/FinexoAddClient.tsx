"use client"

import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { searchTaxpayer, trackReturns, addClient, getQrmpPreference } from '@/app/actions/client';
import { 
  Building2, FileText, Briefcase, User, Phone, Settings, 
  Key, Paperclip, CheckCircle2, ChevronUp, ChevronDown, 
  Loader2, Search, Star, X, AlertCircle, Eye
} from 'lucide-react';

interface Props {
  initialView?: 'add' | 'list';
}

// ── SAVED CLIENTS (local state for demo) ──
const DEMO_CLIENTS = [
  { id: '1', gstin: '22AAAAA0000A1Z5', legalName: 'ACME INDUSTRIES LTD', tradeName: 'ACME INDUSTRIES', state: 'Chhattisgarh', status: 'Active', type: 'Regular' },
  { id: '2', gstin: '29AJIPA1572ER2M', legalName: 'ANGAD JASBIRSINGH ARORA', tradeName: 'ARORA ENTERPRISES', state: 'Karnataka', status: 'Active', type: 'Regular' },
  { id: '3', gstin: '08ADIPA5715B1Z3', legalName: 'DEEPAK KUMAR SHARMA', tradeName: 'SHARMA TRADERS', state: 'Rajasthan', status: 'Active', type: 'Regular' },
  { id: '4', gstin: '27AAPFU0939F1ZV', legalName: 'ULTRATECH CEMENT LIMITED', tradeName: 'ULTRATECH CEMENT', state: 'Maharashtra', status: 'Active', type: 'Regular' },
  { id: '5', gstin: '33AABCT1332L1ZZ', legalName: 'TATA CONSULTANCY SERVICES LIMITED', tradeName: 'TCS', state: 'Tamil Nadu', status: 'Active', type: 'Regular' },
];

export function FinexoAddClient({ initialView = 'add' }: Props) {
  const [view, setView] = useState<'add' | 'list'>(initialView);
  const [clients, setClients] = useState(DEMO_CLIENTS);
  
  // ── ADD CLIENT STATE ──
  const [activeTab, setActiveTab] = useState('GST Details');
  const [gstin, setGstin] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [gstData, setGstData] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [isSaving, setIsSaving] = useState(false);
  
  // Form state
  const [gstinStatus, setGstinStatus] = useState('Active');
  const [regType, setRegType] = useState('Regular');
  const [regDate, setRegDate] = useState('');
  const [cancelDate, setCancelDate] = useState('');
  const [address, setAddress] = useState('');
  const [legalName, setLegalName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [pan, setPan] = useState('');
  const [stateName, setStateName] = useState('');
  const [gstChecked, setGstChecked] = useState(true);
  const [itChecked, setItChecked] = useState(true);
  
  // Returns tracking state
  const [returnsData, setReturnsData] = useState<any[]>([]);
  const [returnsFy, setReturnsFy] = useState('2024-2025');
  const [loadingReturns, setLoadingReturns] = useState(false);
  
  // QRMP state
  const [qrmpData, setQrmpData] = useState<any[]>([]);

  // Client list search
  const [listSearch, setListSearch] = useState('');

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const TABS = [
    { name: 'Basic Details', icon: Building2 },
    { name: 'GST Details', icon: FileText },
    { name: 'Income Tax Details', icon: Briefcase },
    { name: 'Contact Persons', icon: User },
    { name: 'Client Groups', icon: Phone },
    { name: 'Custom Fields', icon: Settings },
    { name: 'Login Details', icon: Key },
    { name: 'Attachments', icon: Paperclip },
  ];

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // ── FETCH GSTIN DETAILS ──
  const handleFetchGST = async () => {
    if (!gstin || gstin.length < 15) {
      showToast('Please enter a valid 15-character GSTIN', 'error');
      return;
    }
    setIsFetching(true);
    const result = await searchTaxpayer(gstin);
    
    if (result.success && result.data) {
      const d = result.data;
      setGstData(d);
      setLegalName(d.lgnm || '');
      setTradeName(d.tradeNam || '');
      setPan(d.pan || '');
      setStateName(d.stateName || '');
      setRegDate(d.rgdt || '');
      setGstinStatus(d.sts || 'Active');
      setRegType(d.dty || 'Regular');
      setAddress(d.addr || '');
      showToast('GST details autofetched successfully from GST Server');
      
      // Also fetch QRMP preference
      const pref = await getQrmpPreference(gstin, '2024-2025');
      if (pref.success) setQrmpData(pref.data || []);
    } else {
      showToast(result.error || 'Failed to fetch GST details', 'error');
    }
    
    setIsFetching(false);
  };

  // ── FETCH RETURN STATUS ──
  const handleFetchReturns = async () => {
    if (!gstin) return;
    setLoadingReturns(true);
    const result = await trackReturns(gstin, returnsFy);
    if (result.success) {
      setReturnsData(result.data || []);
    }
    setLoadingReturns(false);
  };

  // ── SAVE CLIENT ──
  const handleSave = async () => {
    if (!gstin || !legalName) {
      showToast('GSTIN and Legal Name are required', 'error');
      return;
    }
    setIsSaving(true);
    const result = await addClient({
      gstin, legalName, tradeName, type: regType,
      state: stateName, address, regDate, pan
    });
    if (result.success) {
      setClients(prev => [...prev, {
        id: `${Date.now()}`, gstin, legalName, tradeName, state: stateName, status: gstinStatus, type: regType
      }]);
      showToast('Client saved successfully!');
      // Reset form
      setGstin(''); setGstData(null); setLegalName(''); setTradeName('');
      setPan(''); setStateName(''); setRegDate(''); setAddress('');
      setReturnsData([]); setQrmpData([]);
    } else {
      showToast(result.error || 'Failed to save client', 'error');
    }
    setIsSaving(false);
  };

  const filteredClients = clients.filter(c => 
    c.legalName.toLowerCase().includes(listSearch.toLowerCase()) ||
    c.tradeName.toLowerCase().includes(listSearch.toLowerCase()) ||
    c.gstin.toLowerCase().includes(listSearch.toLowerCase())
  );

  // ═══════════════════ LIST VIEW ═══════════════════
  if (view === 'list') {
    return (
      <div className="w-full pb-20">
        <div className="max-w-[1200px] mx-auto px-6 py-6 text-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <h1 className="text-[22px] font-bold">Client List</h1>
            <Button onClick={() => setView('add')} className="bg-indigo-600 hover:bg-indigo-700 font-bold text-sm">+ Add Client</Button>
          </div>
          
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={listSearch} onChange={e => setListSearch(e.target.value)} placeholder="Search clients..." className="w-full border rounded-lg pl-10 pr-4 py-2 text-sm" />
          </div>

          <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b bg-slate-50/70">
                <tr>
                  <th className="px-5 py-3.5 w-10"><input type="checkbox" className="accent-indigo-600" /></th>
                  <th className="px-5 py-3.5">GSTIN</th>
                  <th className="px-5 py-3.5">Legal Name</th>
                  <th className="px-5 py-3.5">Trade Name</th>
                  <th className="px-5 py-3.5">State</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Type</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-slate-50/50 text-slate-600 font-medium cursor-pointer">
                    <td className="px-5 py-3"><input type="checkbox" className="accent-indigo-600" /></td>
                    <td className="px-5 py-3 font-mono text-xs text-indigo-700 font-bold">{c.gstin}</td>
                    <td className="px-5 py-3 font-bold text-slate-800">{c.legalName}</td>
                    <td className="px-5 py-3">{c.tradeName}</td>
                    <td className="px-5 py-3">{c.state}</td>
                    <td className="px-5 py-3"><span className={`text-[11px] px-2.5 py-1 rounded font-bold ${c.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.status}</span></td>
                    <td className="px-5 py-3">{c.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════ ADD CLIENT VIEW ═══════════════════
  return (
    <div className="w-full pb-32 relative">
      {/* Toast */}
      {toastMessage && (
        <div className={`fixed top-16 right-6 ${toastType === 'error' ? 'border-red-100' : 'border-green-100'} bg-white border shadow-xl rounded-lg p-4 flex gap-3 z-50 max-w-[360px] animate-in fade-in slide-in-from-top-5`}>
          {toastType === 'error' 
            ? <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            : <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
          }
          <div className="flex-1">
            <h4 className="text-sm font-bold text-slate-800">{toastType === 'error' ? 'Error' : 'GSTIN Details'}</h4>
            <p className="text-xs text-slate-500 font-medium">{toastMessage}</p>
          </div>
          <button onClick={() => setToastMessage('')} className="text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="max-w-[1200px] mx-auto px-6 py-6">
        <div className="bg-white rounded-xl border shadow-sm p-6">
          {/* Header */}
          <div className="flex justify-between items-center border-b pb-5 mb-5">
            <h1 className="text-[22px] font-bold text-slate-800">Add Client</h1>
            <div className="flex gap-3">
              <Button variant="outline" className="font-bold text-sm" onClick={() => setView('list')}>Cancel</Button>
              <Button 
                onClick={handleSave}
                disabled={isSaving}
                className="bg-indigo-600 hover:bg-indigo-700 font-bold text-sm min-w-[110px]"
              >
                {isSaving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : 'Save Client'}
              </Button>
            </div>
          </div>

          {/* Taxes Applicable */}
          <div className="mb-5">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Taxes Applicable *</h3>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={gstChecked} onChange={e => setGstChecked(e.target.checked)} className="w-4 h-4 accent-indigo-600 rounded" />
                <span className="text-sm font-bold text-slate-700">GST</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={itChecked} onChange={e => setItChecked(e.target.checked)} className="w-4 h-4 accent-indigo-600 rounded" />
                <span className="text-sm font-bold text-slate-700">Income Tax</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-indigo-600 rounded" />
                <span className="text-sm font-bold text-slate-700">Other</span>
              </label>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b flex gap-1 overflow-x-auto mb-6">
            {TABS.map(tab => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`flex items-center gap-2 px-3 py-3 text-[12px] font-bold whitespace-nowrap border-b-[3px] transition-all ${
                  activeTab === tab.name 
                    ? 'border-indigo-600 text-indigo-700' 
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                <tab.icon className="w-4 h-4" /> {tab.name}
              </button>
            ))}
          </div>

          {/* ── GST Details Tab ── */}
          {activeTab === 'GST Details' && (
            <div className="max-w-3xl space-y-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4">GST Details</h2>
              
              {/* GSTIN Input + Fetch */}
              <FormRow label="GSTIN" required>
                <div className="flex gap-2">
                  <Input 
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="Enter 15-character GSTIN"
                    className="flex-1 font-mono tracking-wider bg-slate-50/50"
                    maxLength={15}
                  />
                  <Button 
                    variant="outline" 
                    onClick={handleFetchGST}
                    disabled={isFetching}
                    className="border-indigo-300 text-indigo-600 hover:bg-indigo-50 font-bold min-w-[80px]"
                  >
                    {isFetching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Fetch'}
                  </Button>
                </div>
              </FormRow>

              {/* Auto-populated fields after fetch */}
              {gstData && (
                <>
                  <FormRow label="Legal Name">
                    <Input value={legalName} onChange={e => setLegalName(e.target.value)} className="bg-green-50/50 border-green-200" />
                  </FormRow>

                  <FormRow label="Trade Name">
                    <Input value={tradeName} onChange={e => setTradeName(e.target.value)} className="bg-green-50/50 border-green-200" />
                  </FormRow>

                  <FormRow label="GSTIN Status">
                    <div className="flex gap-8">
                      {['Active', 'Cancelled', 'Suspended'].map(s => (
                        <label key={s} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                          <input type="radio" name="gst_status" checked={gstinStatus === s} onChange={() => setGstinStatus(s)} className="accent-indigo-600 w-4 h-4" /> {s}
                        </label>
                      ))}
                    </div>
                  </FormRow>

                  <FormRow label="Registration Type">
                    <div className="flex gap-8">
                      {['Regular', 'Composition'].map(t => (
                        <label key={t} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                          <input type="radio" name="reg_type" checked={regType === t} onChange={() => setRegType(t)} className="accent-indigo-600 w-4 h-4" /> {t}
                        </label>
                      ))}
                    </div>
                  </FormRow>

                  <FormRow label="Registration Date" required>
                    <Input value={regDate} onChange={e => setRegDate(e.target.value)} className="max-w-[300px]" />
                  </FormRow>

                  <FormRow label="PAN">
                    <Input value={pan} readOnly className="max-w-[300px] bg-slate-50" />
                  </FormRow>

                  <FormRow label="State">
                    <Input value={stateName} readOnly className="max-w-[300px] bg-slate-50" />
                  </FormRow>

                  <FormRow label="Cancellation Date">
                    <Input type="date" value={cancelDate} onChange={e => setCancelDate(e.target.value)} className="max-w-[300px]" placeholder="dd/mm/yyyy" />
                  </FormRow>

                  <FormRow label="Registered Address" alignTop>
                    <textarea 
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      className="flex min-h-[80px] w-full max-w-[400px] rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 outline-none"
                    />
                  </FormRow>

                  {gstData.nba && (
                    <FormRow label="Nature of Business">
                      <div className="flex flex-wrap gap-2">
                        {gstData.nba.map((n: string) => (
                          <span key={n} className="text-[11px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-semibold">{n}</span>
                        ))}
                      </div>
                    </FormRow>
                  )}

                  {gstData.einvoiceStatus && (
                    <FormRow label="E-Invoice Status">
                      <span className={`text-sm font-bold ${gstData.einvoiceStatus === 'Yes' ? 'text-green-600' : 'text-slate-500'}`}>
                        {gstData.einvoiceStatus}
                      </span>
                    </FormRow>
                  )}

                  {/* QRMP Preference */}
                  {qrmpData.length > 0 && (
                    <FormRow label="QRMP Preference">
                      <div className="flex gap-4">
                        {qrmpData.map((q: any) => (
                          <div key={q.quarter} className="bg-slate-50 border rounded-lg px-3 py-2 text-center">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">{q.quarter}</div>
                            <div className={`text-sm font-bold ${q.preference === 'Q' ? 'text-blue-600' : 'text-amber-600'}`}>
                              {q.preference === 'Q' ? 'Quarterly' : 'Monthly'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </FormRow>
                  )}

                  {/* ── RETURN TRACKING SECTION ── */}
                  <div className="border-t pt-6 mt-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-sm text-slate-800">📋 Return Filing Status (View & Track)</h3>
                      <div className="flex gap-2 items-center">
                        <select value={returnsFy} onChange={e => setReturnsFy(e.target.value)} className="border rounded-lg px-3 py-1.5 text-xs font-semibold">
                          <option value="2024-2025">FY 2024-25</option>
                          <option value="2023-2024">FY 2023-24</option>
                          <option value="2022-2023">FY 2022-23</option>
                        </select>
                        <Button variant="outline" onClick={handleFetchReturns} disabled={loadingReturns} className="text-xs font-bold h-8">
                          {loadingReturns ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Fetch Returns'}
                        </Button>
                      </div>
                    </div>
                    {returnsData.length > 0 && (
                      <div className="bg-slate-50/80 border rounded-lg overflow-hidden">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-100 text-[10px] font-bold text-slate-500 uppercase">
                            <tr>
                              <th className="px-3 py-2.5 text-left">Return</th>
                              <th className="px-3 py-2.5 text-left">Period</th>
                              <th className="px-3 py-2.5 text-left">Status</th>
                              <th className="px-3 py-2.5 text-left">Filing Date</th>
                              <th className="px-3 py-2.5 text-left">ARN</th>
                            </tr>
                          </thead>
                          <tbody>
                            {returnsData.slice(0, 12).map((r: any, i: number) => (
                              <tr key={i} className="border-t border-slate-200/70 hover:bg-white">
                                <td className="px-3 py-2 font-bold text-indigo-700">{r.return_type}</td>
                                <td className="px-3 py-2 text-slate-600">{r.month_label}</td>
                                <td className="px-3 py-2">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    r.status === 'Filed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                                  }`}>{r.status}</span>
                                </td>
                                <td className="px-3 py-2 text-slate-500">{r.date_of_filing || '—'}</td>
                                <td className="px-3 py-2 font-mono text-slate-400 text-[10px]">{r.arn || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Basic Details Tab ── */}
          {activeTab === 'Basic Details' && (
            <div className="max-w-3xl space-y-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Basic Details</h2>
              <FormRow label="Client Name" required>
                <Input value={legalName} onChange={e => setLegalName(e.target.value)} placeholder="Enter client name" />
              </FormRow>
              <FormRow label="Trade Name">
                <Input value={tradeName} onChange={e => setTradeName(e.target.value)} placeholder="Enter trade name" />
              </FormRow>
              <FormRow label="PAN" required>
                <Input value={pan} onChange={e => setPan(e.target.value.toUpperCase())} placeholder="Enter PAN" maxLength={10} className="max-w-[300px] font-mono" />
              </FormRow>
              <FormRow label="Mobile Number">
                <Input type="tel" placeholder="Enter mobile number" className="max-w-[300px]" />
              </FormRow>
              <FormRow label="Email">
                <Input type="email" placeholder="Enter email address" />
              </FormRow>
              <FormRow label="File Number">
                <Input placeholder="Auto-generated or enter manually" className="max-w-[300px]" />
              </FormRow>
            </div>
          )}

          {/* ── Custom Fields Tab ── */}
          {activeTab === 'Custom Fields' && (
            <div className="max-w-3xl space-y-6">
              <div className="flex justify-between items-center mb-4 pb-3 border-b">
                <h2 className="text-lg font-bold text-slate-800">Custom Fields Details</h2>
                <div className="flex gap-2">
                  <Button variant="outline" className="text-indigo-600 border-indigo-200 bg-indigo-50/50 font-bold h-8 text-xs">- Hide Blank</Button>
                  <Button variant="outline" className="text-indigo-600 border-indigo-200 bg-indigo-50/50 font-bold h-8 text-xs">+ New Custom Field</Button>
                </div>
              </div>
              {['ESI', 'Insurance', 'PF', 'TDS'].map((label) => (
                <FormRow key={label} label={label}>
                  <div className="flex gap-8 items-center">
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="radio" name={label} className="w-4 h-4 accent-indigo-600" /> Yes</label>
                      <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="radio" name={label} className="w-4 h-4 accent-indigo-600" /> No</label>
                    </div>
                    <span className="text-xs text-indigo-500 cursor-pointer hover:underline font-medium">Remove Selection</span>
                  </div>
                </FormRow>
              ))}
            </div>
          )}

          {/* ── Contact Persons Tab ── */}
          {activeTab === 'Contact Persons' && (
            <div className="max-w-3xl space-y-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Contact Persons</h2>
              <FormRow label="Name" required><Input placeholder="Contact person name" /></FormRow>
              <FormRow label="Designation"><Input placeholder="e.g. Partner, Manager" className="max-w-[300px]" /></FormRow>
              <FormRow label="Mobile" required><Input type="tel" placeholder="Mobile number" className="max-w-[300px]" /></FormRow>
              <FormRow label="Email"><Input type="email" placeholder="Email address" /></FormRow>
              <FormRow label="WhatsApp"><Input type="tel" placeholder="WhatsApp number (for reminders)" className="max-w-[300px]" /></FormRow>
              <Button variant="outline" className="text-indigo-600 border-indigo-200 font-bold text-xs">+ Add Another Contact Person</Button>
            </div>
          )}

          {/* ── Income Tax Details Tab ── */}
          {activeTab === 'Income Tax Details' && (
            <div className="max-w-3xl space-y-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Income Tax Details</h2>
              <FormRow label="PAN" required>
                <Input value={pan} onChange={e => setPan(e.target.value.toUpperCase())} className="max-w-[300px] font-mono" />
              </FormRow>
              <FormRow label="Assessment Year">
                <select className="border rounded-md px-3 py-2 text-sm font-medium max-w-[300px] w-full">
                  <option>2025-26</option><option>2024-25</option><option>2023-24</option>
                </select>
              </FormRow>
              <FormRow label="Filing Status">
                <div className="flex gap-6">
                  {['Individual', 'HUF', 'Firm', 'Company'].map(t => (
                    <label key={t} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="radio" name="filing_status" className="accent-indigo-600 w-4 h-4" /> {t}
                    </label>
                  ))}
                </div>
              </FormRow>
              <FormRow label="ITR Form Type">
                <select className="border rounded-md px-3 py-2 text-sm font-medium max-w-[300px] w-full">
                  <option>ITR-1 (Sahaj)</option><option>ITR-2</option><option>ITR-3</option><option>ITR-4 (Sugam)</option><option>ITR-5</option><option>ITR-6</option><option>ITR-7</option>
                </select>
              </FormRow>
            </div>
          )}

          {/* ── Placeholder Tabs ── */}
          {['Client Groups', 'Login Details', 'Attachments'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Settings className="w-12 h-12 mb-4 opacity-30" />
              <h3 className="text-lg font-bold text-slate-500">{activeTab}</h3>
              <p className="text-sm">This section will be available after saving the client.</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating scroll buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-40">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-indigo-700 transition-colors"><ChevronUp className="w-4 h-4"/></button>
        <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-indigo-700 transition-colors"><ChevronDown className="w-4 h-4"/></button>
      </div>
    </div>
  );
}

// ── Form Row Component ──
function FormRow({ label, required, children, alignTop }: { label: string; required?: boolean; children: React.ReactNode; alignTop?: boolean }) {
  return (
    <div className={`grid grid-cols-[180px_1fr] gap-4 text-sm font-bold ${alignTop ? 'items-start' : 'items-center'}`}>
      <span className="text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <div>{children}</div>
    </div>
  );
}
