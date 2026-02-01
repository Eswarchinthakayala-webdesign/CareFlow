
import React, { useMemo, useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  ChevronLeft,
  Phone,
  Mail,
  Edit2,
  Trash2,
  Printer,
  Save,
  X,
  User,
  Activity,
  ArrowRight,
  MoreHorizontal,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';
import { useData } from '../../context/DataContext';

const AppointmentDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateAppointmentStatus, updateAppointmentDetails } = useData();

  // Find appointment and its parent case
  const resolvedData = useMemo(() => {
    if (!data.cases) return null;

    for (const c of data.cases) {
      const foundApt = c.appointments.find(a => a.id === id);
      if (foundApt) {
        return {
          originalAppointment: foundApt,
          caseDetails: c,
          caseStages: data.case_types[c.case_type] || []
        };
      }
    }
    return null;
  }, [id, data]);

  // Local state for edits
  const [editedAppointment, setEditedAppointment] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleData, setRescheduleData] = useState({ date: '', startTime: '', endTime: '' });

  useEffect(() => {
    if (resolvedData) {
      setEditedAppointment(resolvedData.originalAppointment);
    }
  }, [resolvedData]);

  const progressPercentage = useMemo(() => {
    if (!resolvedData || !resolvedData.caseDetails || !resolvedData.caseStages || resolvedData.caseStages.length === 0) return 0;
    const { caseDetails, caseStages } = resolvedData;
    const completedStages = new Set(
        caseDetails.appointments
            .filter(apt => apt.status === 'Completed')
            .map(apt => apt.stage)
    );
    return Math.round((completedStages.size / caseStages.length) * 100);
  }, [resolvedData]);

  if (!resolvedData || !editedAppointment) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Calendar size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Appointment Not Found</h2>
          <p className="text-slate-500 mb-6 mt-2">The requested appointment ID "{id}" could not be found in our records.</p>
          <button
            onClick={() => navigate('/appointments')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Return to Appointments
          </button>
        </div>
      </div>
    );
  }

  const { caseDetails, caseStages } = resolvedData;

  // Mock patient object
  const patient = {
     name: caseDetails.patient_name,
     id: caseDetails.patient_name.toLowerCase().replace(/\s+/g, '-'),
     email: `${caseDetails.patient_name.split(' ')[0].toLowerCase()}@example.com`,
     phone: '+91 98765 43210',
     age: 34,
     gender: 'Male',
     lastVisit: '2 weeks ago',
     imgInitials: caseDetails.patient_name.split(' ').map(n => n[0]).join('').substring(0,2)
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      if (editedAppointment) {
          updateAppointmentDetails(id, editedAppointment);
      }
      setIsSaving(false);
      setIsEditing(false);
      toast.success("Appointment details updated successfully");
    }, 800);
  };



  const confirmReschedule = () => {
       updateAppointmentDetails(id, {
           appointment_date: rescheduleData.date,
           start_time: rescheduleData.startTime,
           end_time: rescheduleData.endTime,
           status: 'Scheduled' // Reset status to scheduled if it was cancelled/completed
       });
       setIsRescheduling(false);
       toast.success("Appointment Rescheduled Successfully");
  };

  const handleAction = (action) => {
    switch(action) {
      case 'complete':
        updateAppointmentStatus(id, 'Completed');
        toast.success("Marked as Completed");
        break;
      case 'cancel':
        if(window.confirm("Are you sure you want to cancel this appointment?")) {
            updateAppointmentStatus(id, 'Cancelled');
            toast.error("Appointment Cancelled");
        }
        break;
      case 'reschedule':
        // Pre-fill with current data
        setRescheduleData({
            date: editedAppointment.appointment_date,
            startTime: editedAppointment.start_time,
            endTime: editedAppointment.end_time
        });
        setIsRescheduling(true);
        break;
      default:
        break;
    }
  };

  const statusConfig = {
    'Completed': { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    'Scheduled': { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    'Cancelled': { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' }
  };

  // Safe fallback for status
  const currentStatusString = editedAppointment.status || 'Scheduled';
  // Case-insensitive lookup helper
  const getStatusKey = (status) => {
      const s = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
      return statusConfig[s] ? s : 'Scheduled';
  };
  const currentStatus = statusConfig[getStatusKey(currentStatusString)];

  return (
    <div className="min-h-screen bg-slate-50/50 font-sans text-slate-900 pb-20 print:bg-white print:p-0">

      {/* Navbar */}
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 sticky top-16 z-20 print:hidden transition-all duration-200">
        <div className="max-w-8xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate('/appointments')}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="px-3 py-1 bg-slate-100 rounded-md font-mono text-xs text-slate-500">
                   {editedAppointment.id}
                </div>
                <div className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${currentStatus.bg} ${currentStatus.color} ${currentStatus.border}`}>
                    {editedAppointment.status}
                </div>
            </div>

            <div className="flex items-center gap-3">
               <button
                 onClick={handlePrint}
                 className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                 title="Print Details"
               >
                  <Printer size={18} />
               </button>

               {isEditing ? (
                 <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
                    <button
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1.5 text-slate-600 hover:bg-white hover:shadow-sm rounded-md transition-all text-sm font-medium"
                        disabled={isSaving}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm transition-all text-sm font-medium"
                    >
                        {isSaving ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={14} />}
                        Save
                    </button>
                 </div>
               ) : (
                 <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 shadow-lg shadow-slate-900/20 transition-all text-sm font-medium"
                 >
                    <Edit2 size={16} />
                    <span>Edit</span>
                 </button>
               )}
            </div>
        </div>
      </div>

      <div className="max-w-8xl mx-auto p-6 md:p-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Patient & Context (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                  
                  {/* Patient Profile Card */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-500 to-teal-400 opacity-10 group-hover:opacity-20 transition-opacity"></div>
                      <div className="relative flex flex-col items-center">
                          <div className="w-20 h-20 rounded-full bg-white p-1 shadow-md mb-4 mt-4">
                              <div className="w-full h-full rounded-full bg-slate-100 flex items-center justify-center text-xl font-extrabold text-slate-400">
                                  {patient.imgInitials}
                              </div>
                          </div>
                          
                          <h2 className="text-xl font-bold text-slate-900">{patient.name}</h2>
                          <div className="flex gap-2 text-sm text-slate-500 mt-1 mb-6">
                              <span>34 Yrs</span>
                              <span>•</span>
                              <span>{patient.gender}</span>
                          </div>

                          <div className="w-full grid grid-cols-2 gap-3">
                              <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-medium text-sm hover:bg-blue-100 transition-colors">
                                  <Phone size={16} /> Call
                              </button>
                              <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-50 text-slate-600 font-medium text-sm hover:bg-slate-100 transition-colors">
                                  <Mail size={16} /> Email
                              </button>
                          </div>
                      </div>
                  </div>

                  {/* Clinical Context */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                      <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wide mb-4 flex items-center gap-2">
                          <Activity size={16} className="text-blue-500" />
                          Associated Case
                      </h4>
                      
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 mb-4">
                          <div className="flex justify-between items-start mb-2">
                              <span className="font-bold text-slate-900">{caseDetails.case_type}</span>
                              <span className="text-xs font-mono text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">{caseDetails.case_code}</span>
                          </div>
                      
                           {(() => {
                                // Calculate Current Stage Index
                                const currentStageIndex = caseStages.indexOf(editedAppointment.stage);
                                const totalStages = caseStages.length;
                                // If not found, default to -1 (0% progress visually, or handle error)
                                const activeIndex = currentStageIndex !== -1 ? currentStageIndex : 0;
                           
                                return (
                                    <>
                                        <div className="flex justify-between items-end mb-3">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Stage</span>
                                                <span className="text-sm font-bold text-slate-800">{editedAppointment.stage}</span>
                                            </div>
                                            <div className="text-right">
                                                 <span className="text-xs font-medium text-slate-500">Step {activeIndex + 1} of {totalStages}</span>
                                            </div>
                                        </div>

                                        {/* Interactive Segmented Progress Bar */}
                                        <div className="flex w-full gap-1 h-2.5 mb-2">
                                            {caseStages.map((stage, idx) => {
                                                let bgClass = "bg-slate-200";
                                                if (idx < activeIndex) bgClass = "bg-emerald-400"; // Past
                                                else if (idx === activeIndex) bgClass = "bg-blue-500"; // Current
                                                
                                                return (
                                                    <div key={idx} className="group relative flex-1 h-full first:rounded-l-full last:rounded-r-full">
                                                        <div className={`w-full h-full ${bgClass} transition-all duration-300 hover:opacity-80`}></div>
                                                        
                                                        {/* Tooltip */}
                                                        <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] font-medium rounded whitespace-nowrap pointer-events-none z-10 shadow-lg">
                                                            {stage}
                                                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </>
                                );
                           })()}
                      </div>

                      <Link 
                        to="/treatments" 
                        className="w-full flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-300 text-sm font-medium text-slate-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                      >
                          View Full Case File
                          <ArrowRight size={16} />
                      </Link>
                  </div>

                  {/* Actions */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-1">
                      {[
                        { label: 'Mark Completed', icon: CheckCircle, color: 'text-emerald-600', hover: 'hover:bg-emerald-50', action: 'complete' },
                        { label: 'Reschedule', icon: Calendar, color: 'text-blue-600', hover: 'hover:bg-blue-50', action: 'reschedule' },
                        { label: 'Cancel Visit', icon: X, color: 'text-red-600', hover: 'hover:bg-red-50', action: 'cancel' }
                      ].map((btn, i) => (
                           <button 
                             key={i}
                             onClick={() => handleAction(btn.action)}
                             className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium text-slate-700 ${btn.hover} rounded-xl transition-colors`}
                           >
                               <btn.icon size={18} className={btn.color} />
                               {btn.label}
                           </button>
                      ))}
                  </div>

              </div>
              
              {/* Right Column: Appointment Details (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                  
                  {/* Status Banner */}
                  <div className={`rounded-2xl p-6 border ${currentStatus.bg} ${currentStatus.border} flex items-start gap-4`}>
                      <div className={`p-2 rounded-full bg-white ${currentStatus.color}`}>
                          <AlertCircle size={24} />
                      </div>
                      <div>
                          <h3 className={`text-lg font-bold ${currentStatus.color}`}>{editedAppointment.status} Appointment</h3>
                          {editedAppointment.status.toLowerCase() === 'scheduled' && (
                              <p className="text-slate-600 text-sm mt-1">This appointment is confirmed for the scheduled time. Ensure all lab materials are ready.</p>
                          )}
                          {editedAppointment.status.toLowerCase() === 'completed' && (
                              <p className="text-slate-600 text-sm mt-1">This visit has been successfully completed and recorded.</p>
                          )}
                          {editedAppointment.status.toLowerCase() === 'cancelled' && (
                              <p className="text-slate-600 text-sm mt-1">This appointment was cancelled. Please reschedule if necessary.</p>
                          )}
                      </div>
                  </div>

                  {/* Detailed Information */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                       <h3 className="font-bold text-slate-800 text-lg mb-6">Appointment Details</h3>
                       
                       <div className="grid md:grid-cols-2 gap-y-8 gap-x-12">
                           
                           <div className="space-y-2">
                               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                   <Calendar size={12} /> Date
                               </label>
                               {isEditing ? (
                                   <input 
                                     type="date" 
                                     value={editedAppointment.appointment_date}
                                     onChange={(e) => setEditedAppointment({...editedAppointment, appointment_date: e.target.value})}
                                     className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                   />
                               ) : (
                                   <p className="text-xl font-medium text-slate-900">
                                       {new Date(editedAppointment.appointment_date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                                   </p>
                               )}
                           </div>

                           <div className="space-y-2">
                               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                   <Clock size={12} /> Time
                               </label>
                               {isEditing ? (
                                   <div className="flex gap-2">
                                       <input 
                                         type="time" 
                                         value={editedAppointment.start_time}
                                         onChange={(e) => setEditedAppointment({...editedAppointment, start_time: e.target.value})}
                                         className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                                       />
                                       <input 
                                         type="time" 
                                         value={editedAppointment.end_time}
                                         onChange={(e) => setEditedAppointment({...editedAppointment, end_time: e.target.value})}
                                         className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                                       />
                                   </div>
                               ) : (
                                   <p className="text-xl font-medium text-slate-900">
                                       {editedAppointment.start_time} — {editedAppointment.end_time}
                                       <span className="ml-2 text-sm text-slate-500 font-normal"> (45m)</span>
                                   </p>
                               )}
                           </div>

                           <div className="space-y-2 md:col-span-2">
                               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                   <Activity size={12} /> Procedure / Stage
                               </label>
                               {isEditing ? (
                                   <div className="flex flex-col gap-1">
                                       <select 
                                         value={editedAppointment.stage}
                                         onChange={(e) => setEditedAppointment({...editedAppointment, stage: e.target.value})}
                                         className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                       >
                                           {data.case_types?.[caseDetails.case_type]?.map(stage => (
                                               <option key={stage} value={stage}>{stage}</option>
                                           ))}
                                       </select>
                                   </div>
                               ) : (
                                   <div className="flex items-center gap-3">
                                       <span className="text-xl font-medium text-slate-900">{editedAppointment.stage}</span>
                                       <span className="text-sm px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold border border-slate-200">
                                            {caseDetails.case_type} Case
                                       </span>
                                   </div>
                               )}
                           </div>

                             {/* Financial Details Section */}
                            <div className="md:col-span-2 pt-6 mt-6 border-t border-slate-100">
                                <h4 className="font-bold text-slate-700 text-sm mb-4">Financial Details</h4>
                                <div className="grid md:grid-cols-2 gap-y-8 gap-x-12">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                            Cost (₹)
                                        </label>
                                        {isEditing ? (
                                             <input 
                                              type="number" 
                                              value={editedAppointment.cost || 0}
                                              onChange={(e) => setEditedAppointment({...editedAppointment, cost: e.target.value})}
                                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                                              placeholder="0.00"
                                            />
                                        ) : (
                                            <p className="text-xl font-medium text-slate-900">
                                                ₹{parseInt(editedAppointment.cost || 0).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                    
                                     <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                            Payment Status
                                        </label>
                                        {isEditing ? (
                                            <select 
                                              value={editedAppointment.payment_status || 'Unpaid'}
                                              onChange={(e) => setEditedAppointment({...editedAppointment, payment_status: e.target.value})}
                                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                                            >
                                                <option value="Unpaid">Unpaid</option>
                                                <option value="Pending">Pending</option>
                                                <option value="Paid">Paid</option>
                                            </select>
                                        ) : (
                                            <div>
                                                 <span className={`px-3 py-1.5 rounded-lg text-sm font-bold uppercase inline-flex items-center gap-2 ${
                                                    (editedAppointment.payment_status || 'Unpaid').toLowerCase() === 'paid' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                                                    (editedAppointment.payment_status || 'Unpaid').toLowerCase() === 'pending' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                                                    'bg-red-100 text-red-700 border border-red-200'
                                                 }`}>
                                                     <span className={`w-2 h-2 rounded-full ${
                                                         (editedAppointment.payment_status || 'Unpaid').toLowerCase() === 'paid' ? 'bg-emerald-500' :
                                                         (editedAppointment.payment_status || 'Unpaid').toLowerCase() === 'pending' ? 'bg-amber-500' :
                                                         'bg-red-500'
                                                     }`}></span>
                                                     {editedAppointment.payment_status || 'Unpaid'}
                                                 </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>


                           <div className="space-y-2 md:col-span-2">
                               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                   <MapPin size={12} /> Location
                               </label>
                               <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
                                   <div className="p-2 bg-white rounded-lg shadow-sm text-slate-400">
                                       <MapPin size={20} />
                                   </div>
                                   <div>
                                       <p className="font-bold text-slate-900">CareFlow Clinic • Main Branch</p>
                                       <p className="text-sm text-slate-500">Room 3B, 2nd Floor • 123 Health Avenue</p>
                                   </div>
                               </div>
                           </div>

                       </div>
                  </div>

                  {/* Notes Area (Mock) */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                      <div className="flex justify-between items-center mb-4">
                          <h3 className="font-bold text-slate-800 text-lg">Clinical Notes</h3>
                          <button className="text-sm font-medium text-blue-600 hover:text-blue-700">Add Note</button>
                      </div>
                      <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 text-amber-900/80 text-sm italic">
                          "Patient reported slight sensitivity after last session. Check for high spots on provisional."
                      </div>
                  </div>

              </div>
          </div>
          
           {/* Reschedule Modal */}
           {isRescheduling && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                  <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                          <h3 className="font-bold text-slate-800 text-lg">Reschedule Appointment</h3>
                          <button 
                            onClick={() => setIsRescheduling(false)}
                            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                          >
                              <X size={20} />
                          </button>
                      </div>
                      
                      <div className="p-6 space-y-4">
                          <div className="space-y-2">
                               <label className="text-sm font-bold text-slate-700">New Date</label>
                               <input 
                                 type="date" 
                                 value={rescheduleData.date}
                                 onChange={(e) => setRescheduleData({...rescheduleData, date: e.target.value})}
                                 className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                               />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                   <label className="text-sm font-bold text-slate-700">Start Time</label>
                                   <input 
                                     type="time" 
                                     value={rescheduleData.startTime}
                                     onChange={(e) => setRescheduleData({...rescheduleData, startTime: e.target.value})}
                                     className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                   />
                              </div>
                              <div className="space-y-2">
                                   <label className="text-sm font-bold text-slate-700">End Time</label>
                                   <input 
                                     type="time" 
                                     value={rescheduleData.endTime}
                                     onChange={(e) => setRescheduleData({...rescheduleData, endTime: e.target.value})}
                                     className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                   />
                              </div>
                          </div>
                      </div>

                      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                          <button 
                            onClick={() => setIsRescheduling(false)}
                            className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
                          >
                              Cancel
                          </button>
                          <button 
                            onClick={confirmReschedule}
                            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all"
                          >
                              Confirm Reschedule
                          </button>
                      </div>
                  </div>
              </div>
           )}
      </div>
    </div>
  );
};

export default AppointmentDetailsPage;
