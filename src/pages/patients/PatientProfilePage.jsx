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
  MoreVertical
} from 'lucide-react';
import { toast } from 'sonner';

const PatientProfilePage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { patients, data } = useData();
    const [activeTab, setActiveTab] = useState('overview');
    const [expandedCase, setExpandedCase] = useState(null);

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

    const stats = {
        totalSpent: patientCases.reduce((sum, c) => sum + (c.financials?.total_estimate || 0), 0),
        completedCases: patientCases.filter(c => c.status === 'Completed').length,
        activeCases: patientCases.filter(c => c.status === 'In Progress').length,
        upcomingAppointments: appointments.filter(a => a.status === 'Scheduled').length
    };

    // Helper for timeline rendering
    const renderCaseTimeline = (caseItem) => {
        const stages = data.case_types[caseItem.case_type] || [];
        const currentStageIndex = stages.indexOf(caseItem.current_stage);

        return (
            <div className="mt-6 pt-6 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300">
                <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Activity size={16} className="text-blue-600" />
                    Stage Timeline
                </h4>
                <div className="space-y-0 relative">
                    {/* Vertical Line */}
                    <div className="absolute left-[11px] top-2 bottom-4 w-0.5 bg-slate-100 z-0"></div>
                    
                    {stages.map((stage, index) => {
                        let status = 'pending';
                        if (index < currentStageIndex) status = 'completed';
                        if (index === currentStageIndex) status = 'current';
                        
                        // Find appointment for this stage if exists
                        const stageApt = caseItem.appointments.find(a => a.stage === stage);

                        return (
                            <div key={stage} className="relative pl-10 pb-6 last:pb-0 z-10 group">
                                <div className={`
                                    absolute left-0 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all bg-white
                                    ${status === 'completed' ? 'border-emerald-500 text-emerald-500' : 
                                      status === 'current' ? 'border-blue-600 text-blue-600 scale-110 shadow-md ring-4 ring-blue-50' : 
                                      'border-slate-300 text-slate-300'}
                                `}>
                                    {status === 'completed' && <CheckCircle size={12} fill="currentColor" className="text-white" />}
                                    {status === 'current' && <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></div>}
                                </div>
                                
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className={`text-sm font-bold ${status === 'current' ? 'text-slate-900' : 'text-slate-600'}`}>
                                            {stage}
                                        </p>
                                        {stageApt && (
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {new Date(stageApt.appointment_date).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                    {status === 'current' && (
                                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase rounded-full">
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

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
            {/* Header / Navbar */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-16 z-20">
                <div className="max-w-7xl mx-auto flex items-center gap-4">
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
                                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                        <h3 className="font-bold text-slate-800 mb-6 flex items-center justify-between">
                                            <span>Financial Overview</span>
                                            <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded-full">Last 12 Months</span>
                                        </h3>
                                        {/* CSS Bar Chart Simulation */}
                                        <div className="flex items-end justify-between h-40 gap-2">
                                            {[40, 70, 30, 85, 50, 65, 90, 45, 60, 35, 75, 55].map((h, i) => (
                                                <div key={i} className="w-full h-full bg-slate-100 rounded-t-lg relative group overflow-hidden">
                                                    <div 
                                                        className="absolute bottom-0 left-0 right-0 bg-blue-500 rounded-t-lg transition-all duration-1000 group-hover:bg-blue-600"
                                                        style={{ height: `${h}%` }}
                                                    ></div>
                                                    {/* Tooltip */}
                                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                        ₹{(h * 100)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex justify-between mt-2 text-[10px] text-slate-400 font-medium uppercase">
                                            <span>Jan</span><span>Dec</span>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg">
                                            <h3 className="font-bold mb-4 flex items-center gap-2">
                                                <Clock size={20} className="text-amber-400" />
                                                Next Appointment
                                            </h3>
                                            {stats.upcomingAppointments > 0 ? (
                                                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-center">
                                                            <div className="text-xs uppercase opacity-70">FEB</div>
                                                            <div className="text-2xl font-bold">12</div>
                                                        </div>
                                                        <div className="h-8 w-px bg-white/20"></div>
                                                        <div>
                                                            <div className="font-bold text-lg">10:30 AM</div>
                                                            <div className="text-sm opacity-80">Extraction - Root Tip</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="text-slate-400 italic">No upcoming appointments.</div>
                                            )}
                                            
                                            <button className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-colors shadow-lg shadow-blue-900/50">
                                                Schedule Appointment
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
                                                <div key={apt.id} className="relative pl-12">
                                                    <div className={`
                                                        absolute left-0 top-1 w-10 h-10 rounded-full border-4 border-white flex items-center justify-center z-10
                                                        ${apt.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}
                                                    `}>
                                                        {apt.status === 'Completed' ? <CheckCircle size={16} /> : <Calendar size={16} />}
                                                    </div>
                                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <span className="font-bold text-slate-800 text-sm">{apt.case_type} - {apt.stage}</span>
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
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {appointments.map(apt => (
                                                <tr key={apt.id} className="hover:bg-slate-50">
                                                    <td className="px-4 py-3 font-medium text-slate-900">{new Date(apt.appointment_date).toLocaleDateString()}</td>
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
        </div>
    );
};

export default PatientProfilePage;
