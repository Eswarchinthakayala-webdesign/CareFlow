import React, { useMemo, useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  ChevronRight,
  ClipboardList,
  Activity,
  CheckCircle,
  Clock
} from 'lucide-react';
import testData from '../../data/test.json';
import { Link } from 'react-router-dom';

const TreatmentsPage = () => {
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const cases = useMemo(() => {
    if (!testData.cases) return [];
    
    return testData.cases.filter(c => {
        const matchesFilter = filter === 'All' || c.case_type === filter;
        const matchesSearch = c.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              c.case_code.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });
  }, [filter, searchTerm]);

  // Derive some stats
  const activeTreatments = cases.length;
  const completedTreatments = cases.filter(c => c.current_stage === 'Review' || c.current_stage === 'Post-insertion Review').length; // Mock logic
  const totalRevenue = cases.reduce((sum, c) => sum + (c.financials?.total_estimate || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-6 md:p-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link to="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Treatments</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Treatment Plans</h1>
          <p className="text-slate-500 mt-1">Manage ongoing clinical cases and workflows.</p>
        </div>
        
        <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">
            <Plus size={18} />
            New Treatment Plan
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-slate-500 text-sm font-medium">Active Cases</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{activeTreatments}</h3>
             </div>
             <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                <Activity size={24} />
             </div>
         </div>
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-slate-500 text-sm font-medium">Est. Revenue</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">₹{(totalRevenue/1000).toFixed(1)}k</h3>
             </div>
             <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                <ClipboardList size={24} />
             </div>
         </div>
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-slate-500 text-sm font-medium">Completed</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{completedTreatments}</h3>
             </div>
             <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                <CheckCircle size={24} />
             </div>
         </div>
      </div>

      {/* Filters & Content */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
                {['All', 'FMR', 'CD', 'FPD', 'MFP'].map(f => (
                    <button 
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                        filter === f 
                        ? 'bg-slate-900 text-white' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    >
                        {f}
                    </button>
                ))}
            </div>
            
            <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search case # or patient..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <th className="px-6 py-4">Case ID</th>
                        <th className="px-6 py-4">Patient</th>
                        <th className="px-6 py-4">Treatment Type</th>
                        <th className="px-6 py-4">Current Stage</th>
                        <th className="px-6 py-4">Progress</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {cases.length > 0 ? cases.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                                <span className="font-mono text-sm font-medium text-slate-700">{c.case_code}</span>
                                <div className="text-xs text-slate-500 mt-0.5">{new Date(c.created_at).toLocaleDateString()}</div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-bold">
                                        {c.patient_name.charAt(0)}
                                    </div>
                                    <span className="text-sm font-medium text-slate-900">{c.patient_name}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                                    {c.case_type}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                                    <span className="text-sm text-slate-700">{c.current_stage}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-blue-500 rounded-full" 
                                        // Mock progress based on stages list index if available, else random
                                        style={{ width: `${Math.floor(Math.random() * 60 + 20)}%` }}
                                    ></div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                    <MoreVertical size={16} />
                                </button>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                No treatments found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

    </div>
  );
};

export default TreatmentsPage;
