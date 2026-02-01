import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { 
  ChevronLeft, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Plus, 
  FileText, 
  Clock, 
  CheckCircle,
  Activity,
  Edit,
  MoreVertical,
  TrendingUp,
  Wallet,
  Check
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

const PatientProfilePage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { patients, data, createCaseWithAppointment, addAppointment } = useData();
    const [activeTab, setActiveTab] = useState('overview');
    const [expandedCase, setExpandedCase] = useState(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newAppointment, setNewAppointment] = useState({
        case_type: '',
        stage: '',
        appointment_date: '',
        start_time: '',
        end_time: '',
        amount: '',
        status: 'Scheduled',
        remarks: '',
        isAutoSchedule: true
    });

    const patient = useMemo(() => patients.find(p => p.id === id), [patients, id]);
    
    const patientCases = useMemo(() => {
        if(!patient || !data.cases) return [];
        return data.cases.filter(c => c.patient_name === patient.name);
    }, [patient, data.cases]);

    const appointments = useMemo(() => {
        return patientCases.flatMap(c => c.appointments.map(a => ({
            ...a,
            case_type: c.case_type,
            case_code: c.case_code
        }))).sort((a,b) => new Date(b.appointment_date) - new Date(a.appointment_date));
    }, [patientCases]);

    if (!patient) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-800">Patient Not Found</h2>
                    <button 
                        onClick={() => navigate('/patients')}
                        className="mt-4 text-blue-600 hover:underline"
                    >
                        Return to Patients List
                    </button>
                </div>
            </div>
        );
    }

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        if(!newAppointment.case_type || !newAppointment.appointment_date) {
            toast.error("Please fill all required fields");
            return;
        }

        // Create new auto-scheduled case
        createCaseWithAppointment(patient, newAppointment);
        toast.success("New Treatment Plan Created & Scheduled!");

        setIsCreateOpen(false);
        // Reset form
        setNewAppointment({
            case_type: '',
            stage: '',
            appointment_date: '',
            start_time: '',
            end_time: '',
            status: 'Scheduled',
            remarks: ''
        });
    };

    const stats = useMemo(() => {
        const totalEstimate = patientCases.reduce((sum, c) => sum + (c.financials?.total_estimate || 0), 0);
        
        // Calculate paid amount from invoices
        const totalPaid = patientCases.reduce((sum, c) => {
            const casePaid = c.financials?.invoices?.reduce((invSum, inv) => {
                return inv.status === 'paid' ? invSum + inv.amount : invSum;
            }, 0) || 0;
            return sum + casePaid;
        }, 0);

        const totalDue = Math.max(0, totalEstimate - totalPaid);

        // Appointment Logic
        const now = new Date();
        const futureApts = appointments.filter(a => new Date(a.appointment_date) >= now && a.status !== 'Completed').sort((a,b) => new Date(a.appointment_date) - new Date(b.appointment_date));
        const pastApts = appointments.filter(a => new Date(a.appointment_date) < now || a.status === 'Completed').sort((a,b) => new Date(b.appointment_date) - new Date(a.appointment_date));

        return {
            totalSpent: totalEstimate,
            totalPaid,
            totalDue,
            completedCases: patientCases.filter(c => c.status === 'Completed').length,
            activeCases: patientCases.filter(c => c.status === 'In Progress').length,
            nextAppointment: futureApts.length > 0 ? futureApts[0] : null,
            lastAppointment: pastApts.length > 0 ? pastApts[0] : null,
            upcomingCount: futureApts.length
        };
    }, [patientCases, appointments]);

    // Financial Chart Data (By Case)
    const financialData = useMemo(() => {
        return patientCases.map(c => {
             const paid = c.financials?.invoices?.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0) || 0;
             return {
                 name: c.case_code,
                 paid: paid,
                 due: (c.financials?.total_estimate || 0) - paid,
                 total: c.financials?.total_estimate || 0
             };
        });
    }, [patientCases]);

    // Helper for timeline rendering
    const renderCaseTimeline = (caseItem) => {
        const stages = data.case_types[caseItem.case_type] || [];
        const currentStageIndex = stages.indexOf(caseItem.current_stage);
        
        // Find the furthest stage that has been completed to infer progress
        const completedIndices = caseItem.appointments
            .filter(a => a.status === 'Completed')
            .map(a => stages.indexOf(a.stage))
            .filter(i => i !== -1);
        const maxCompletedIndex = Math.max(-1, ...completedIndices);

        return (
            <div className="mt-6 pt-6 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300">
                <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Activity size={16} className="text-blue-600" />
                    Stage Timeline
                </h4>
                <div className="space-y-0 relative">
                    {/* Vertical Line */}
                    <div className="absolute left-[11px] top-3 bottom-6 w-0.5 bg-slate-200 z-0 rounded-full"></div>
                    
                    {stages.map((stage, index) => {
                        // Find ALL appointments for this stage to get the latest interaction
                        const stageAppointments = caseItem.appointments.filter(a => a.stage === stage);
                        const latestApt = stageAppointments.length > 0 
                            ? stageAppointments.sort((a,b) => new Date(b.appointment_date) - new Date(a.appointment_date))[0] 
                            : null;

                        // Determine visual status
                        const isCurrent = index === currentStageIndex;
                        const hasCompletedApt = latestApt && latestApt.status === 'Completed';
                        
                        // Smart Completion Logic: 
                        // It is done if: 
                        // 1. It is visually "past" the current active stage
                        // 2. OR it has an explicit completed record
                        // 3. OR it is "upstream" of a completed stage (Waterfall rule: if Step 5 is done, Steps 1-4 must be done)
                        const isDone = (index < currentStageIndex) || hasCompletedApt || (index < maxCompletedIndex);
                        
                        let statusConfig = {
                            container: 'bg-white border-slate-300 text-slate-300',
                            icon: null
                        };

                        if (isCurrent) {
                            statusConfig = {
                                container: 'bg-white border-blue-600 text-blue-600 ring-4 ring-blue-50 scale-110 shadow-md',
                                icon: <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></div>
                            };
                        } else if (isDone) {
                            statusConfig = {
                                container: 'bg-emerald-500 border-emerald-500 text-white shadow-sm',
                                icon: <Check size={14} strokeWidth={3} />
                            };
                        } else if (latestApt) {
                            // Scheduled/Future
                            statusConfig = {
                                container: 'bg-white border-blue-400 text-blue-400 border-dashed',
                                icon: <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                            };
                        }

                        return (
                            <div key={stage} className="relative pl-10 pb-8 last:pb-0 z-10 group">
                                <div className={`
                                    absolute left-0 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                                    ${statusConfig.container}
                                `}>
                                    {statusConfig.icon}
                                </div>
                                
                                <div className="flex justify-between items-start -mt-0.5">
                                    <div 
                                      className="cursor-pointer hover:opacity-80 transition-opacity"
                                      onClick={(e) => {
                                          if(latestApt) {
                                              e.stopPropagation();
                                              navigate(`/appointments/${latestApt.id}`);
                                          }
                                      }}
                                    >
                                        <p className={`text-sm font-bold transition-colors ${isCurrent ? 'text-slate-900' : isDone ? 'text-slate-800' : 'text-slate-400'}`}>
                                            {stage}
                                        </p>
                                        {latestApt && (
                                            <div className="flex items-center gap-2 mt-1">
                                                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                                                    <Calendar size={10} />
                                                    {new Date(latestApt.appointment_date).toLocaleDateString()}
                                                </p>
                                                {latestApt.status !== 'Completed' && latestApt.status !== 'Cancelled' && (
                                                    <span className="text-[10px] px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded font-bold uppercase">
                                                        Upcoming
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {isCurrent && (
                                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase rounded-full shadow-sm">
                                            Current
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // Modal
    const renderCreateModal = () => (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
               <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                   <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                       <h3 className="font-bold text-slate-800 text-lg">New Treatment Plan</h3>
                       <button onClick={() => setIsCreateOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-full">
                           <Edit size={18} className="rotate-45" /> {/* Using rotate-45 Edit as generic close or use X */}
                       </button>
                   </div>
                   
                   <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
                       <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-700">Patient</label>
                           <input type="text" value={patient.name} disabled className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-medium" />
                       </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700">Case Type</label>
                                <Select 
                                    value={newAppointment.case_type} 
                                    onValueChange={(val) => setNewAppointment(prev => ({ ...prev, case_type: val }))}
                                >
                                    <SelectTrigger className="bg-white border-slate-200">
                                        <SelectValue placeholder="Select Treatment" />
                                    </SelectTrigger>
                                    <SelectContent className="z-[70]">
                                        {data.case_types && Object.keys(data.case_types).map(type => (
                                            <SelectItem key={type} value={type}>{type}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700">Stage</label>
                                <Select 
                                    value={newAppointment.stage} 
                                    onValueChange={(val) => setNewAppointment(prev => ({ ...prev, stage: val }))}
                                    disabled={!newAppointment.case_type}
                                >
                                    <SelectTrigger className="bg-white border-slate-200">
                                        <SelectValue placeholder="Select Stage" />
                                    </SelectTrigger>
                                    <SelectContent className="z-[70]">
                                        {newAppointment.case_type && data.case_types[newAppointment.case_type]?.map(stage => (
                                            <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                       <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700">Start Date</label>
                                <input 
                                  type="date"
                                  value={newAppointment.appointment_date}
                                  onChange={(e) => setNewAppointment({...newAppointment, appointment_date: e.target.value})}
                                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                                />
                           </div>
                           <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700">Time</label>
                                <div className="flex gap-2">
                                    <input 
                                      type="time"
                                      value={newAppointment.start_time}
                                      onChange={(e) => setNewAppointment({...newAppointment, start_time: e.target.value})}
                                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                                    />
                                    <input 
                                      type="time"
                                      value={newAppointment.end_time}
                                      onChange={(e) => setNewAppointment({...newAppointment, end_time: e.target.value})}
                                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                                    />
                                </div>
                           </div>
                       </div>
                       
                         <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-700">
                                  Appointment Cost (₹)
                              </label>
                              <input 
                                type="number"
                                value={newAppointment.amount}
                                onChange={(e) => setNewAppointment({...newAppointment, amount: e.target.value})}
                                placeholder="0.00"
                                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                              />
                               {newAppointment.case_type && (
                                   <p className="text-[10px] text-slate-500 font-medium">
                                       Standard Case Total: <span className="text-blue-600">₹{(data.prices?.[newAppointment.case_type] || 0).toLocaleString()}</span>
                                   </p>
                               )}
                         </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-700">Remarks</label>
                            <textarea 
                              rows={2}
                              value={newAppointment.remarks}
                              onChange={(e) => setNewAppointment({...newAppointment, remarks: e.target.value})}
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                              placeholder="Add notes..."
                            />
                        </div>

                       <div className="pt-4 flex justify-end gap-3">
                           <button 
                             type="button"
                             onClick={() => setIsCreateOpen(false)}
                             className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
                           >
                               Cancel
                           </button>
                           <button 
                             type="submit"
                             className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-lg"
                           >
                               Create Appointment
                           </button>
                       </div>
                   </form>
               </div>
          </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
            {/* Header / Navbar */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-16 z-20">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => navigate('/patients')}
                            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">Patient Profile</h1>
                            <p className="text-xs text-slate-500">View details and history</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsCreateOpen(true)}
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 flex items-center gap-2"
                    >
                        <Plus size={16} /> New Appointment
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-6">
                
                {/* Profile Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-teal-500/10 rounded-bl-full z-0"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
                        <div className="flex-shrink-0">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-teal-400 p-1 shadow-lg">
                                <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                    <span className="text-4xl font-bold text-slate-800">{patient.name.charAt(0)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 space-y-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-3xl font-bold text-slate-900">{patient.name}</h2>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                                            ID: {patient.id.substring(0,6).toUpperCase()}
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold uppercase tracking-wider">
                                            {patient.gender || 'Active'}
                                        </span>
                                    </div>
                                </div>
                                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                    <Edit size={20} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-blue-500 shadow-sm">
                                        <Phone size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-medium uppercase">Phone</p>
                                        <p className="text-sm font-bold text-slate-800">{patient.phone}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-teal-500 shadow-sm">
                                        <Mail size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-medium uppercase">Email</p>
                                        <p className="text-sm font-bold text-slate-800 truncate max-w-[150px]">{patient.email || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-amber-500 shadow-sm">
                                        <Activity size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-medium uppercase">Total Value</p>
                                        <p className="text-sm font-bold text-slate-800">₹{(stats.totalSpent/1000).toFixed(1)}k</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Tabs */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
                    <div className="flex border-b border-slate-100">
                        {['overview', 'cases', 'appointments'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex-1 px-6 py-4 text-sm font-bold uppercase tracking-wide border-b-2 transition-colors
                                    ${activeTab === tab 
                                        ? 'border-blue-500 text-blue-600 bg-blue-50/50' 
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                    }
                                `}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="p-6">
                        {activeTab === 'overview' && (
                            <div className="space-y-8">
                                {/* Analytics Section */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                                    <Wallet size={18} className="text-emerald-600" />
                                                    Financial Status
                                                </h3>
                                                <p className="text-xs text-slate-500 mt-1">Payment tracking by case</p>
                                            </div>
                                            <div className="text-right">
                                                 <p className="text-xs text-slate-400 font-medium uppercase">Total Due</p>
                                                 <p className="text-lg font-bold text-amber-500">₹{(stats.totalDue).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex-1 min-h-[200px] w-full">
                                            {financialData.length > 0 ? (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={financialData} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }} barSize={20}>
                                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                                                        <XAxis type="number" hide />
                                                        <YAxis dataKey="name" type="category" tick={{fontSize: 10, fill: '#64748b'}} width={80} />
                                                        <RechartsTooltip 
                                                            cursor={{fill: '#f8fafc'}}
                                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                        />
                                                        <Bar dataKey="paid" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} name="Paid" />
                                                        <Bar dataKey="due" stackId="a" fill="#f59e0b" radius={[0, 4, 4, 0]} name="Due" />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            ): (
                                                <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                                                    No financial data available.
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="mt-4 flex gap-4 text-xs font-medium text-slate-500 justify-center">
                                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></div> Paid</div>
                                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-amber-500 rounded-sm"></div> Due</div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl ring-1 ring-white/10 relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <Calendar size={120} />
                                            </div>
                                            
                                            <h3 className="font-bold mb-6 flex items-center gap-2 relative z-10">
                                                <Clock size={20} className="text-blue-400" />
                                                Next Appointment
                                            </h3>
                                            
                                            {stats.nextAppointment ? (
                                                <div 
                                                    onClick={() => navigate(`/appointments/${stats.nextAppointment.id}`)}
                                                    className="bg-white/10 rounded-xl p-5 backdrop-blur-md border border-white/10 relative z-10 cursor-pointer hover:bg-white/20 transition-colors"
                                                >
                                                    <div className="flex items-center gap-5">
                                                        <div className="text-center min-w-[60px]">
                                                            <div className="text-xs font-bold uppercase text-blue-300 mb-1">
                                                                {new Date(stats.nextAppointment.appointment_date).toLocaleString('default', { month: 'short' })}
                                                            </div>
                                                            <div className="text-3xl font-bold leading-none tracking-tight">
                                                                {new Date(stats.nextAppointment.appointment_date).getDate()}
                                                            </div>
                                                        </div>
                                                        <div className="h-10 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                                                        <div>
                                                            <div className="font-bold text-xl mb-0.5">
                                                                {stats.nextAppointment.start_time}
                                                            </div>
                                                            <div className="text-sm text-slate-300 font-medium truncate max-w-[150px]">
                                                                {stats.nextAppointment.stage}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {stats.nextAppointment.notes && (
                                                        <div className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-400 italic">
                                                            "{stats.nextAppointment.notes}"
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="bg-white/5 rounded-xl p-8 text-center border border-white/5 relative z-10">
                                                    <p className="text-slate-400 italic mb-2">No upcoming visits</p>
                                                    <p className="text-xs text-slate-500">Schedule a new appointment to stay on track.</p>
                                                </div>
                                            )}
                                            
                                            <button 
                                                onClick={() => setIsCreateOpen(true)}
                                                className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-900/50 relative z-10 flex items-center justify-center gap-2"
                                            >
                                                <Plus size={16} /> Schedule Visit
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Recent Activity / Timeline */}
                                    <div>
                                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                            <Activity size={20} className="text-blue-500" />
                                            Clinical Timeline
                                        </h3>
                                        <div className="space-y-6 relative before:absolute before:left-[19px] before:top-2 before:bottom-0 before:w-0.5 before:bg-slate-100">
                                            {appointments.slice(0, 5).map((apt, i) => (
                                                <div key={apt.id} className="relative pl-12 group cursor-pointer" onClick={() => navigate(`/appointments/${apt.id}`)}>
                                                    <div className={`
                                                        absolute left-0 top-1 w-10 h-10 rounded-full border-4 border-white flex items-center justify-center z-10 group-hover:scale-110 transition-transform
                                                        ${apt.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}
                                                    `}>
                                                        {apt.status === 'Completed' ? <CheckCircle size={16} /> : <Calendar size={16} />}
                                                    </div>
                                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 group-hover:shadow-md group-hover:bg-white transition-all">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <span className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">{apt.case_type} - {apt.stage}</span>
                                                            <span className="text-xs text-slate-400">{new Date(apt.appointment_date).toLocaleDateString()}</span>
                                                        </div>
                                                        <p className="text-sm text-slate-600 mb-2">{apt.notes || 'No notes recorded.'}</p>
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                            apt.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                                                        }`}>
                                                            {apt.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                            {appointments.length === 0 && (
                                                <div className="text-slate-500 text-sm italic pl-4">No timeline activity yet.</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Patient Notes */}
                                    <div className="space-y-6">
                                        <div className="bg-white rounded-2xl border border-slate-200 p-6">
                                            <h3 className="font-bold text-slate-800 mb-4">Patient Notes</h3>
                                            <textarea 
                                                className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
                                                placeholder="Add general notes about the patient..."
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'cases' && (
                            <div className="space-y-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-slate-800">Clinical Cases</h3>
                                    <button className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
                                        <Plus size={16} /> New Case
                                    </button>
                                </div>
                                {patientCases.length > 0 ? patientCases.map(c => (
                                    <div 
                                        key={c.id} 
                                        onClick={() => setExpandedCase(expandedCase === c.id ? null : c.id)}
                                        className={`border rounded-xl p-5 cursor-pointer transition-all duration-200 group
                                            ${expandedCase === c.id ? 'border-blue-300 ring-4 ring-blue-50 bg-white' : 'border-slate-200 hover:border-blue-300 bg-white'}
                                        `}
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                                                    {c.case_type}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{c.case_code}</h4>
                                                    <p className="text-xs text-slate-500">Started: {new Date(c.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${c.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                    {c.status}
                                                </span>
                                                <ChevronLeft size={20} className={`text-slate-400 transition-transform ${expandedCase === c.id ? '-rotate-90' : 'rotate-180'}`} />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <FileText size={16} className="text-slate-400" />
                                            <span>Estimate: ₹{c.financials?.total_estimate}</span>
                                        </div>

                                        {/* Expanded Timeline */}
                                        {expandedCase === c.id && renderCaseTimeline(c)}
                                    </div>
                                )) : (
                                    <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                        No cases found for this patient.
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'appointments' && (
                             <div className="space-y-4">
                                <h3 className="font-bold text-slate-800 mb-4">Appointment History</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="text-xs text-slate-500 uppercase font-semibold bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-4 py-3">Date</th>
                                                <th className="px-4 py-3">Time</th>
                                                <th className="px-4 py-3">Case</th>
                                                <th className="px-4 py-3">Stage</th>
                                                <th className="px-4 py-3">Status</th>
                                                <th className="px-4 py-3">Payment</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {appointments.map(apt => (
                                                <tr 
                                                    key={apt.id} 
                                                    onClick={() => navigate(`/appointments/${apt.id}`)}
                                                    className="hover:bg-slate-50 cursor-pointer group"
                                                >
                                                    <td className="px-4 py-3 font-medium text-slate-900 group-hover:text-blue-600 transition-colors">{new Date(apt.appointment_date).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3 text-slate-600">{apt.start_time}</td>
                                                    <td className="px-4 py-3 text-slate-600">{apt.case_code}</td>
                                                    <td className="px-4 py-3 text-slate-600">{apt.stage}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                            apt.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-blue-50 text-blue-700 border border-blue-100'
                                                        }`}>
                                                            {apt.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="text-xs font-bold text-slate-900">₹{parseInt(apt.cost || 0).toLocaleString()}</span>
                                                            <span className={`text-[10px] uppercase font-bold ${
                                                                (apt.payment_status || 'Unpaid').toLowerCase() === 'paid' ? 'text-emerald-600' :
                                                                (apt.payment_status || 'Unpaid').toLowerCase() === 'pending' ? 'text-amber-600' :
                                                                'text-red-500'
                                                            }`}>
                                                                {apt.payment_status || 'Unpaid'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                             </div>
                        )}
                    </div>
                </div>

            </div>
            {isCreateOpen && renderCreateModal()}

        </div>
    );
};

export default PatientProfilePage;
