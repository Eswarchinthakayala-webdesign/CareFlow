import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Search,
  Filter,
  Clock,
  MoreVertical,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  Check
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const AppointmentsPage = () => {
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
      caseId: '',
      date: '',
      startTime: '',
      endTime: '',
      stage: '',
      notes: ''
  });

  const navigate = useNavigate();
  const { data, addAppointment } = useData();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const appointments = useMemo(() => {
    if (!data.cases) return [];

    // Flatten appointments from all cases
    const allApts = data.cases.flatMap(c =>
      c.appointments.map(a => ({
        ...a,
        patient_name: c.patient_name,
        case_code: c.case_code,
        case_type: c.case_type
      }))
    );

    return allApts
      .filter(apt => {
        const matchesFilter = filter === 'All' || apt.status.toLowerCase() === filter.toLowerCase();
        const matchesSearch = apt.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              apt.case_code.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));
  }, [filter, searchTerm, data]);

  // Reset page when filter/search changes
  useMemo(() => {
     setCurrentPage(1);
  }, [filter, searchTerm]);

  const paginatedAppointments = useMemo(() => {
      const startIndex = (currentPage - 1) * itemsPerPage;
      return appointments.slice(startIndex, startIndex + itemsPerPage);
  }, [appointments, currentPage]);

  const getStatusColor = (status) => {
    switch(status.toLowerCase()) {
      case 'completed': return 'bg-emerald-100 text-emerald-700';
      case 'scheduled': return 'bg-blue-100 text-blue-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
     if(!data.cases) return { total: 0, upcoming: 0, completed: 0 };

     // Simplify mock stats for now, relying on the filtered/flattened list potential or raw data
     const all = data.cases.flatMap(c => c.appointments);
     return {
         total: all.length,
         upcoming: all.filter(a => a.status.toLowerCase() === 'scheduled').length,
         completed: all.filter(a => a.status.toLowerCase() === 'completed').length
     }
  }, [data]);

  const activeCases = useMemo(() => data.cases || [], [data]);
  const selectedCase = useMemo(() => activeCases.find(c => c.id === newAppointment.caseId), [activeCases, newAppointment.caseId]);
  const availableStages = useMemo(() => selectedCase ? data.case_types[selectedCase.case_type] : [], [selectedCase, data]);

  const handleAddSubmit = (e) => {
      e.preventDefault();
      if(!newAppointment.caseId || !newAppointment.date || !newAppointment.startTime || !newAppointment.endTime || !newAppointment.stage) {
          toast.error("Please fill in all required fields");
          return;
      }

      addAppointment(newAppointment.caseId, {
          appointment_date: newAppointment.date,
          start_time: newAppointment.startTime,
          end_time: newAppointment.endTime,
          stage: newAppointment.stage,
          status: 'Scheduled',
          notes: newAppointment.notes
      });
      
      setIsAddModalOpen(false);
      setNewAppointment({ caseId: '', date: '', startTime: '', endTime: '', stage: '', notes: '' });
      toast.success("New appointment scheduled successfully");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-6 md:p-10 pb-20 relative">

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Appointments</h1>
          <p className="text-slate-500 mt-1">Manage your schedule and patient visits</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
        >
          <Plus size={20} />
          <span className="font-semibold">New Appointment</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-sm font-medium">Total Appointments</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <Calendar size={24} />
            </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-sm font-medium">Upcoming</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.upcoming}</h3>
            </div>
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                <Clock size={24} />
            </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-sm font-medium">Completed</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.completed}</h3>
            </div>
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <Calendar size={24} />
            </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search by patient or case ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 text-slate-700 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
           {['All', 'Scheduled', 'Completed', 'Cancelled'].map(status => (
             <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  filter.toLowerCase() === status.toLowerCase()
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
             >
                {status.charAt(0).toUpperCase() + status.slice(1)}
             </button>
           ))}
        </div>
      </div>

      {/* Appointments List */}
      {/* Appointments List - Desktop Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Time</th>
                        <th className="px-6 py-4">Patient</th>
                        <th className="px-6 py-4">Case Details</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Payment</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {paginatedAppointments.length > 0 ? paginatedAppointments.map((apt) => {
                        const caseStages = data.case_types?.[apt.case_type] || [];
                        const stageIndex = caseStages.indexOf(apt.stage);
                        
                        return (
                        <tr
                            key={apt.id}
                            onClick={() => navigate(`/appointments/${apt.id}`)}
                            className="hover:bg-slate-50 transition-colors group cursor-pointer"
                        >
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex-col flex items-center justify-center w-10 h-10 bg-slate-100 rounded-lg text-slate-600 font-bold border border-slate-200">
                                        <span className="text-xs uppercase">{new Date(apt.appointment_date).toLocaleString('default', { month: 'short' })}</span>
                                        <span className="text-lg leading-none">{new Date(apt.appointment_date).getDate()}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="font-medium text-slate-700">{apt.start_time} - {apt.end_time}</span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="font-medium text-slate-900">{apt.patient_name}</div>
                                <div className="text-xs text-slate-500">Last visit: 12 days ago</div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-slate-500 uppercase">{apt.case_type} - {apt.case_code}</span>
                                    <span className="text-sm text-slate-700">{apt.stage}</span>
                                    {stageIndex !== -1 && (
                                        <span className="text-xs text-slate-500 mt-0.5">Step {stageIndex + 1} of {caseStages.length}</span>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(apt.status)}`}>
                                    {apt.status}
                                </span>
                            </td>
                             <td className="px-6 py-4">
                                <div className="flex flex-col gap-1 items-start">
                                     <span className="text-xs font-bold text-slate-700">₹{parseInt(apt.cost || 0).toLocaleString()}</span>
                                     <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                                         (apt.payment_status || 'Unpaid').toLowerCase() === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                                         (apt.payment_status || 'Unpaid').toLowerCase() === 'pending' ? 'bg-amber-50 text-amber-600' :
                                         'bg-red-50 text-red-600'
                                     }`}>
                                         {apt.payment_status || 'Unpaid'}
                                     </span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                    <MoreVertical size={16} />
                                </button>
                            </td>
                        </tr>
                    )}) : (
                        <tr>
                            <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                No appointments found matching your filters.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
         </div>
      </div>

       {/* Appointments List - Mobile Cards */}
       <div className="md:hidden space-y-4">
           {paginatedAppointments.length > 0 ? paginatedAppointments.map((apt) => {
                const caseStages = data.case_types?.[apt.case_type] || [];
                const stageIndex = caseStages.indexOf(apt.stage);
                
                return (
               <div 
                   key={apt.id}
                   onClick={() => navigate(`/appointments/${apt.id}`)}
                   className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm active:scale-[98%] transition-transform"
               >
                 <div className="flex justify-between items-start mb-3">
                     <div className="flex items-center gap-3">
                        <div className="flex-col flex items-center justify-center w-12 h-12 bg-slate-100 rounded-lg text-slate-600 font-bold border border-slate-200">
                            <span className="text-xs uppercase">{new Date(apt.appointment_date).toLocaleString('default', { month: 'short' })}</span>
                            <span className="text-lg leading-none">{new Date(apt.appointment_date).getDate()}</span>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900">{apt.patient_name}</h4>
                            <p className="text-sm text-slate-500">{apt.start_time} - {apt.end_time}</p>
                        </div>
                     </div>
                     <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${getStatusColor(apt.status)}`}>
                        {apt.status}
                     </span>
                 </div>
                 
                 <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 mb-3">
                     <div className="flex justify-between items-end">
                         <div>
                             <p className="text-xs font-bold text-slate-500 uppercase">{apt.case_type} - {apt.case_code}</p>
                             <p className="font-medium text-slate-800 text-sm mt-0.5">{apt.stage}</p>
                         </div>
                         {stageIndex !== -1 && (
                            <span className="text-xs font-mono text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                {stageIndex + 1}/{caseStages.length}
                            </span>
                         )}
                     </div>
                 </div>
               </div>
           )}) : (
               <div className="text-center py-12 text-slate-500">
                   No appointments found.
               </div>
           )}
       </div>


      {/* Pagination Controls */}
      {appointments.length > 0 && (
         <div className="flex items-center justify-between mt-6">
            <span className="text-sm text-slate-500">
                Showing {Math.min(appointments.length, (currentPage - 1) * itemsPerPage + 1)} - {Math.min(appointments.length, currentPage * itemsPerPage)} of {appointments.length}
            </span>
            <div className="flex gap-2">
                <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                >
                    <ChevronLeft size={20} />
                </button>
                <button 
                    onClick={() => setCurrentPage(p => Math.min(Math.ceil(appointments.length / itemsPerPage), p + 1))}
                    disabled={currentPage >= Math.ceil(appointments.length / itemsPerPage)}
                    className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                >
                    <ChevronRight size={20} />
                </button>
            </div>
         </div>
      )
     }

      {/* New Appointment Modal */}
      {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <h3 className="font-bold text-slate-800 text-lg">Schedule New Appointment</h3>
                      <button 
                        onClick={() => setIsAddModalOpen(false)}
                        className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                      >
                          <X size={20} />
                      </button>
                  </div>
                  
                  <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
                      
                      {/* Case Selection */}
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">Select Patient / Case</label>
                          <select 
                            required
                            value={newAppointment.caseId}
                            onChange={(e) => setNewAppointment({...newAppointment, caseId: e.target.value, stage: ''})}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                              <option value="">-- Select Case --</option>
                              {activeCases.map(c => (
                                  <option key={c.id} value={c.id}>
                                      {c.patient_name} ({c.case_type} - {c.case_code})
                                  </option>
                              ))}
                          </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                               <label className="text-sm font-bold text-slate-700">Date</label>
                               <input 
                                 required
                                 type="date" 
                                 value={newAppointment.date}
                                 onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})}
                                 className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                               />
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                               <label className="text-sm font-bold text-slate-700">Start Time</label>
                               <input 
                                 required
                                 type="time" 
                                 value={newAppointment.startTime}
                                 onChange={(e) => setNewAppointment({...newAppointment, startTime: e.target.value})}
                                 className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                               />
                          </div>
                          <div className="space-y-2">
                               <label className="text-sm font-bold text-slate-700">End Time</label>
                               <input 
                                 required
                                 type="time" 
                                 value={newAppointment.endTime}
                                 onChange={(e) => setNewAppointment({...newAppointment, endTime: e.target.value})}
                                 className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                               />
                          </div>
                      </div>

                      {/* Stage Selection */}
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">Treatment Stage</label>
                          <select 
                            required
                            disabled={!newAppointment.caseId}
                            value={newAppointment.stage}
                            onChange={(e) => setNewAppointment({...newAppointment, stage: e.target.value})}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
                          >
                              <option value="">-- Select Stage --</option>
                              {availableStages && availableStages.map(stage => (
                                  <option key={stage} value={stage}>{stage}</option>
                              ))}
                          </select>
                      </div>

                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">Notes (Optional)</label>
                          <textarea 
                            rows="2"
                            value={newAppointment.notes}
                            onChange={(e) => setNewAppointment({...newAppointment, notes: e.target.value})}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
                            placeholder="Add clinical notes..."
                          ></textarea>
                      </div>

                      <div className="pt-4 flex justify-end gap-3">
                          <button 
                            type="button"
                            onClick={() => setIsAddModalOpen(false)}
                            className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
                          >
                              Cancel
                          </button>
                          <button 
                            type="submit"
                            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all"
                          >
                              <Check size={18} />
                              Schedule Appointment
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}

    </div>
  );
};

export default AppointmentsPage;
