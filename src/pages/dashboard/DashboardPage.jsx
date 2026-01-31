import React, { useMemo } from 'react';
import { 
  Activity, 
  Calendar, 
  Search, 
  Bell, 
  Users, 
  FileText, 
  MessageSquare, 
  Settings,
  LogOut,
  MoreVertical,
  TrendingUp,
  PieChart as PieChartIcon
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import testData from '../../data/test.json';

const DashboardPage = () => {
  const doctorName = testData.doctor.name;
  
  // Data Processing
  const { 
    appointments, 
    stats, 
    revenueData,
    caseDistribution
  } = useMemo(() => {
    const cases = testData.cases || [];
    
    // 1. Upcoming Appointments
    const upcomingAppointments = cases.flatMap(caseItem => 
      caseItem.appointments
        .filter(apt => apt.status === 'Scheduled')
        .map(apt => ({
          ...apt,
          patient_name: caseItem.patient_name,
          case_code: caseItem.case_code
        }))
    ).sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date)).slice(0, 5);

    // 2. Stats Calculation
    const totalPatients = new Set(cases.map(c => c.patient_name)).size;
    const totalRevenue = cases.reduce((sum, c) => sum + (c.financials?.total_estimate || 0), 0);
    const activeCases = cases.length;
    
    // Mock "today's" appointments count (random for demo or match specific date if needed)
    // For now, let's just count scheduled appointments for the next 7 days as "Active Activity"
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const activityCount = upcomingAppointments.length;

    // 3. Revenue Trend (Mocking monthly distribution based on created_at dates of cases)
    const monthlyRevenue = {};
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Initialize some months
    months.forEach(m => monthlyRevenue[m] = 0);

    cases.forEach(c => {
      const date = new Date(c.created_at);
      const month = date.toLocaleString('default', { month: 'short' });
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (c.financials?.total_estimate || 0);
    });
    
    // Filter out months with 0 revenue to keep chart clean or show last 6 months
    // For demo, we just map specific months that have data
    const chartData = Object.keys(monthlyRevenue)
        .filter(m => monthlyRevenue[m] > 0)
        .map(month => ({
            name: month,
            revenue: monthlyRevenue[month]
        }));
    
    // If empty (e.g. strict matching), mock some data for the visual
    if (chartData.length === 0) {
        chartData.push(
            { name: 'Jan', revenue: 150000 },
            { name: 'Feb', revenue: 230000 },
            { name: 'Mar', revenue: 180000 },
            { name: 'Apr', revenue: 320000 },
            { name: 'May', revenue: 290000 }
        );
    }

    // 4. Case Distribution
    const caseTypes = {};
    cases.forEach(c => {
      caseTypes[c.case_type] = (caseTypes[c.case_type] || 0) + 1;
    });

    const pieData = Object.keys(caseTypes).map(type => ({
      name: type,
      value: caseTypes[type]
    }));

    return {
      appointments: upcomingAppointments,
      stats: {
        patients: totalPatients,
        revenue: totalRevenue,
        cases: activeCases,
        activity: activityCount
      },
      revenueData: chartData,
      caseDistribution: pieData
    };
  }, []);

  const COLORS = ['#3b82f6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ef4444'];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-10">
      
      {/* Main Content */}
      <main className="w-full">
        
        <div className="p-6 max-w-8xl mx-auto space-y-6">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                 <div>
                    <h1 className="text-2xl font-bold text-slate-800">Clinic Overview</h1>
                    <p className="text-sm text-slate-500">Welcome back, {doctorName}</p>
                 </div>
                 <div className="flex items-center gap-4">
                     {/* Search and other top-level actions can go here or be in Global Header */}
                 </div>
            </div>
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
               <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <p className="text-sm font-medium text-slate-500">Total Patients</p>
                  <div className="flex items-end justify-between mt-2">
                      <h3 className="text-2xl font-bold text-slate-800">{stats.patients}</h3>
                      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600">Active</span>
                  </div>
               </div>
               <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <p className="text-sm font-medium text-slate-500">Pending Activity</p>
                  <div className="flex items-end justify-between mt-2">
                      <h3 className="text-2xl font-bold text-slate-800">{stats.activity}</h3>
                      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-indigo-50 text-indigo-600">Tasks</span>
                  </div>
               </div>
               <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <p className="text-sm font-medium text-slate-500">Active Cases</p>
                  <div className="flex items-end justify-between mt-2">
                      <h3 className="text-2xl font-bold text-slate-800">{stats.cases}</h3>
                      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-amber-50 text-amber-600">Progress</span>
                  </div>
               </div>
               <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <p className="text-sm font-medium text-slate-500">Est. Revenue</p>
                  <div className="flex items-end justify-between mt-2">
                      <h3 className="text-2xl font-bold text-slate-800">₹{(stats.revenue / 100000).toFixed(2)}L</h3>
                      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-600">Pipeline</span>
                  </div>
               </div>
            </div>

            {/* Analytics Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
              
              {/* Revenue Chart */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-bold text-slate-800">Revenue Trends</h3>
                    <p className="text-sm text-slate-500">Case Volume Overview</p>
                  </div>
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <TrendingUp size={20} />
                  </div>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(val) => `₹${val/1000}k`} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(val) => [`₹${val.toLocaleString()}`, 'Value']}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Case Distribution Chart */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                   <div>
                    <h3 className="font-bold text-slate-800">Treatment Distribution</h3>
                    <p className="text-sm text-slate-500">By Case Type</p>
                  </div>
                  <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                    <PieChartIcon size={20} />
                  </div>
                </div>
                <div className="h-64">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={caseDistribution}
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {caseDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                      </PieChart>
                   </ResponsiveContainer>
                </div>
              </div>

            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                
                {/* Upcoming Appointments */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Calendar size={18} className="text-blue-500" />
                            Upcoming Appointments
                        </h3>
                        <a href="/appointments" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View Calendar</a>
                    </div>
                    <div className="divide-y divide-slate-50">
                        {appointments.length > 0 ? appointments.map((apt) => (
                            <div key={apt.id} className="p-4 flex items-center hover:bg-slate-50 transition-colors group">
                                <div className="flex-col flex items-center justify-center w-12 h-12 bg-blue-50 rounded-lg text-blue-600 mr-4">
                                     <span className="text-xs font-bold uppercase">{new Date(apt.appointment_date).toLocaleString('default', { month: 'short' })}</span>
                                     <span className="text-lg font-bold">{new Date(apt.appointment_date).getDate()}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h4 className="text-sm font-bold text-slate-900">{apt.patient_name}</h4>
                                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                            {apt.start_time} - {apt.end_time}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                                        {apt.stage}
                                        {apt.case_code && (
                                            <>
                                                <span className="text-slate-300 mx-1">|</span>
                                                <span>{apt.case_code}</span>
                                            </>
                                        )}
                                    </p>
                                </div>
                                <button className="ml-4 p-2 text-slate-400 hover:text-slate-600">
                                    <MoreVertical size={16} />
                                </button>
                            </div>
                        )) : (
                          <div className="p-8 text-center text-slate-500">
                             No upcoming appointments scheduled.
                          </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-600 to-teal-500 rounded-xl p-6 text-white shadow-lg">
                        <h3 className="text-lg font-bold mb-2">New Patient?</h3>
                        <p className="text-blue-100 text-sm mb-4">Start a new clinical case workflow.</p>
                        <button className="w-full py-2.5 bg-white text-blue-600 rounded-lg font-bold text-sm hover:bg-blue-50 transition-colors shadow-sm">
                            + Create Case
                        </button>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                         <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide text-slate-400">Recent Updates</h3>
                         <div className="space-y-4">
                            {[
                                { text: 'Dr. Suresh created Case #FMR-2026-1033', time: '10m ago' },
                                { text: 'Invoices generated for FPD-2026-1005', time: '1h ago' },
                                { text: 'Appointment completed for Arjun Reddy', time: '2h ago' },
                            ].map((activity, i) => (
                                <div key={i} className="flex gap-3 items-start">
                                    <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-400 shrink-0"></div>
                                    <div>
                                        <p className="text-sm text-slate-700 leading-tight">{activity.text}</p>
                                        <p className="text-xs text-slate-400 mt-0.5">{activity.time}</p>
                                    </div>
                                </div>
                            ))}
                         </div>
                    </div>
                </div>

            </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
