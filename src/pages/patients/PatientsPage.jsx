import React, { useMemo, useState } from 'react';
import { 
  Users, 
  Search, 
  ChevronRight, 
  MoreVertical, 
  Phone, 
  Mail, 
  MapPin,
  Calendar,
  FileText,
  X,
  Plus
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

const PatientsPage = () => {
  const { patients: initialPatients, data, addPatient } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const navigate = useNavigate();
  
  const [newPatient, setNewPatient] = useState({
      name: '',
      email: '',
      phone: '',
      case_type: '',
      current_stage: '',
      appointment_date: '',
      start_time: '',
      status: 'Scheduled'
  });

  // Merge patients list with case statistics
  const patientsWithStats = useMemo(() => {
    return initialPatients.map(p => {
        const pCases = data.cases ? data.cases.filter(c => c.patient_name === p.name) : [];
        
        return {
            ...p,
            active_cases: pCases.length, // Simplified: assuming all are active
            total_spent: pCases.reduce((sum, c) => sum + (c.financials?.total_estimate || 0), 0),
            latest_case_code: pCases.length > 0 ? pCases[pCases.length-1].case_code : null
        };
    }).filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [initialPatients, data.cases, searchTerm]);

  const handleAddSubmit = (e) => {
      e.preventDefault();
      if(!newPatient.name || !newPatient.phone) {
          toast.error("Name and Phone are required");
          return;
      }
      
      addPatient(newPatient);
      toast.success("Patient added successfully");
      setIsAddOpen(false);
      setNewPatient({ name: '', email: '', phone: '', gender: '', blood_group: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-6 md:p-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link to="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Patients</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Patient Database</h1>
          <p className="text-slate-500 mt-1">View and manage patient records.</p>
        </div>
        
        <div className="flex gap-3">
             <div className="relative w-full md:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search patients..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-colors shadow-sm"
                />
             </div>
            <button 
                onClick={() => setIsAddOpen(true)}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 whitespace-nowrap flex items-center gap-2"
            >
                <Plus size={18} /> Add Patient
            </button>
        </div>
      </div>

      {/* Patients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {patientsWithStats.map((patient) => (
            <div 
                key={patient.id} 
                onClick={() => navigate(`/patients/${patient.id}`)}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow group cursor-pointer active:scale-[99%] duration-200"
            >
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 p-[2px]">
                            <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                 <span className="text-lg font-bold text-slate-800">{patient.name.charAt(0)}</span>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{patient.name}</h3>
                            <p className="text-xs text-slate-500">ID: {patient.id.substring(0,6).toUpperCase()}</p>
                        </div>
                    </div>
                    <button className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-50 rounded-lg transition-colors">
                        <MoreVertical size={18} />
                    </button>
                </div>
                
                <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                        <Mail size={16} className="text-slate-400" />
                        {patient.email || 'No email provided'}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                        <Phone size={16} className="text-slate-400" />
                        {patient.phone}
                    </div>
                     <div className="flex items-center gap-3 text-sm text-slate-600">
                        <Calendar size={16} className="text-slate-400" />
                        Last Visit: {patient.last_visit ? new Date(patient.last_visit).toLocaleDateString() : 'New Patient'}
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                         <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Active Cases</p>
                         <p className="text-lg font-bold text-slate-800">{patient.active_cases}</p>
                    </div>
                     <div className="text-right">
                         <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Total Value</p>
                         <p className="text-lg font-bold text-emerald-600">₹{(patient.total_spent/1000).toFixed(1)}k</p>
                    </div>
                </div>
            </div>
        ))}
      </div>
      
      {patientsWithStats.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
              <Users size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-lg font-medium text-slate-700">No patients found</p>
              <p>Try adding a new patient to get started.</p>
          </div>
      )}

      {/* Add Patient Modal */}
      {isAddOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 print:hidden">
               <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                   <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                       <h3 className="font-bold text-slate-800 text-lg">Add New Patient</h3>
                       <button 
                         onClick={() => setIsAddOpen(false)}
                         className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                       >
                           <X size={20} />
                       </button>
                   </div>
                   
                   <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
                       <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Full Name</label>
                            <input 
                              required
                              type="text" 
                              value={newPatient.name}
                              onChange={(e) => setNewPatient({...newPatient, name: e.target.value})}
                              placeholder="e.g. Rajesh Kumar"
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">Phone</label>
                                <input 
                                  required
                                  type="tel" 
                                  value={newPatient.phone}
                                  onChange={(e) => setNewPatient({...newPatient, phone: e.target.value})}
                                  placeholder="+91..."
                                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                           </div>
                           <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">Email (Optional)</label>
                                <input 
                                  type="email" 
                                  value={newPatient.email}
                                  onChange={(e) => setNewPatient({...newPatient, email: e.target.value})}
                                  placeholder="patient@example.com"
                                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                           </div>
                       </div>
                       
                       <div className="space-y-4 pt-4 border-t border-slate-100">
                           <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                               <FileText size={16} className="text-blue-500" /> Case Details
                           </h4>
                           <div className="grid grid-cols-2 gap-4">
                               <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700">Case Type</label>
                                    <Select 
                                        value={newPatient.case_type} 
                                        onValueChange={(val) => setNewPatient(prev => ({ ...prev, case_type: val, current_stage: '' }))}
                                    >
                                        <SelectTrigger className="bg-slate-50 border-slate-200">
                                            <SelectValue placeholder="Select Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {data.case_types && Object.keys(data.case_types).map(type => (
                                                <SelectItem key={type} value={type}>{type}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                               </div>
                               <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700">Current Stage</label>
                                    <Select 
                                        value={newPatient.current_stage} 
                                        onValueChange={(val) => setNewPatient(prev => ({ ...prev, current_stage: val }))}
                                        disabled={!newPatient.case_type}
                                    >
                                        <SelectTrigger className="bg-slate-50 border-slate-200">
                                            <SelectValue placeholder="Select Stage" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {newPatient.case_type && data.case_types[newPatient.case_type]?.map(stage => (
                                                <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                               </div>
                           </div>
                       </div>

                       <div className="space-y-4 pt-4 border-t border-slate-100">
                           <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                               <Calendar size={16} className="text-blue-500" /> First Appointment
                           </h4>
                           <div className="grid grid-cols-2 gap-4">
                               <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700">Date</label>
                                    <input 
                                      type="date"
                                      value={newPatient.appointment_date}
                                      onChange={(e) => setNewPatient({...newPatient, appointment_date: e.target.value})}
                                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    />
                               </div>
                               <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700">Time</label>
                                    <div className="flex gap-2">
                                        <input 
                                          type="time"
                                          value={newPatient.start_time}
                                          onChange={(e) => setNewPatient({...newPatient, start_time: e.target.value})}
                                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                        />
                                    </div>
                               </div>
                           </div>
                       </div>

                       <div className="pt-4 flex justify-end gap-3">
                           <button 
                             type="button"
                             onClick={() => setIsAddOpen(false)}
                             className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
                           >
                               Cancel
                           </button>
                           <button 
                             type="submit"
                             className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all"
                           >
                               Add Patient
                           </button>
                       </div>
                   </form>
               </div>
          </div>
      )}

    </div>
  );
};

export default PatientsPage;
