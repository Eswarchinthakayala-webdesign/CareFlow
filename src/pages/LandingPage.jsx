import { 
  Activity, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  CheckCircle, 
  Lock, 
  Search, 
  Bell, 
  Menu, 
  Play, 
  Stethoscope, 
  TrendingUp,
  Home,
  LayoutGrid,
  MessageSquare
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden selection:bg-teal-100 selection:text-teal-900">
      
      {/* Navigation */}
      <nav className="fixed w-full z-50 glass border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center text-white">
                <Activity size={20} />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-teal-500">
                CareFlow
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-slate-600 hover:text-blue-600 transition-colors text-sm font-medium">Features</a>
              <a href="#how-it-works" className="text-slate-600 hover:text-blue-600 transition-colors text-sm font-medium">How it Works</a>
              <a href="#testimonials" className="text-slate-600 hover:text-blue-600 transition-colors text-sm font-medium">Testimonials</a>
              <Link to="/signup" className="bg-slate-900 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-slate-800 transition-all hover:shadow-lg hover:shadow-blue-500/20">
                Get Started
              </Link>
            </div>

          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none z-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl mix-blend-multiply animate-float"></div>
          <div className="absolute top-40 right-10 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl mix-blend-multiply animate-float-delayed"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-semibold uppercase tracking-wide mb-6 animate-fade-in-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Live Clinical Sync
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 mb-6 leading-tight animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            CareFlow — Clinical workflows, <br className="hidden md:block"/>
            <span className="text-gradient">perfectly in sync</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-600 mb-10 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Manage patient cases, appointments, and treatment stages in real time — without refresh, without chaos.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/signup" className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-blue-600 to-teal-500 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all transform hover:-translate-y-0.5 text-center">
              Get Started Free
            </Link>
            <button className="w-full sm:w-auto px-8 py-3.5 bg-white text-slate-700 border border-slate-200 rounded-full font-semibold hover:border-blue-200 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 group">
              See How It Works
              <Play size={16} className="text-blue-500 group-hover:scale-110 transition-transform" fill="currentColor" />
            </button>
          </div>

          {/* Floating UI Mockup */}
          <div className="mt-20 relative max-w-5xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            {/* Main Dashboard Card */}
            <div className="relative z-10 bg-white rounded-2xl shadow-2xl shadow-blue-900/10 border border-slate-200/60 overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/50 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400/80"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400/80"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-400/80"></div>
                </div>
                <div className="flex bg-white border border-slate-200 rounded-md px-3 py-1.5 items-center gap-2 text-xs text-slate-500 w-64 shadow-sm">
                  <Search size={12} />
                  <span>Search patients...</span>
                </div>
              </div>
              
              <div className="grid grid-cols-12 min-h-[500px]">
                {/* Sidebar */}
                <div className="col-span-2 border-r border-slate-100 bg-slate-50/30 p-4 hidden md:block">
                  <div className="space-y-1">
                    {['Dashboard', 'Appointments', 'Patients', 'Treatments', 'Messages'].map((item, i) => (
                      <div key={item} className={`p-2 rounded-md text-sm font-medium cursor-pointer ${i === 0 ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-100'}`}>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Content */}
                <div className="col-span-12 md:col-span-10 p-6 bg-white">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">Clinic Overview</h3>
                      <p className="text-sm text-slate-500">Good morning, Dr. Sarah</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button className="p-2 text-slate-400 hover:text-blue-500 transition-colors relative">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                      </button>
                      <div className="w-8 h-8 rounded-full bg-teal-100 border border-teal-200 flex items-center justify-center text-teal-700 font-bold text-xs">
                        DS
                      </div>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {[
                      { label: 'Appointments', value: '12', color: 'blue' },
                      { label: 'Pending Cases', value: '5', color: 'amber' },
                      { label: 'Completed', value: '28', color: 'emerald' }
                    ].map((stat) => (
                      <div key={stat.label} className="p-4 rounded-xl border border-slate-100 shadow-sm bg-white hover:border-blue-100 transition-colors">
                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{stat.label}</p>
                        <p className={`text-2xl font-bold mt-1 text-${stat.color}-600`}>{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Timeline */}
                  <div className="border border-slate-100 rounded-xl p-5 shadow-sm">
                    <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                       <Clock size={16} className="text-blue-500" /> Today's Timeline
                    </h4>
                    <div className="space-y-4">
                       {[
                         { time: '09:00 AM', patient: 'Alex Johnson', type: 'Consultation', status: 'Completed', color: 'emerald' },
                         { time: '10:30 AM', patient: 'Maria Garcia', type: 'Follow-up', status: 'In Progress', color: 'blue' },
                         { time: '11:45 AM', patient: 'James Smith', type: 'Extraction', status: 'Upcoming', color: 'slate' },
                       ].map((item, i) => (
                         <div key={i} className="flex items-center gap-4 group cursor-pointer">
                           <div className="w-20 text-xs font-semibold text-slate-400">{item.time}</div>
                           <div className="flex-1 p-3 rounded-lg border border-slate-100 bg-slate-50/50 group-hover:bg-blue-50/50 group-hover:border-blue-100 transition-all flex justify-between items-center">
                              <div>
                                <p className="text-sm font-semibold text-slate-800">{item.patient}</p>
                                <p className="text-xs text-slate-500">{item.type}</p>
                              </div>
                              <span className={`px-2 py-1 rounded-full text-[10px] font-bold bg-${item.color}-50 text-${item.color}-600 border border-${item.color}-100`}>
                                {item.status}
                              </span>
                           </div>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Antigravity Floating Elements */}
            <div className="absolute -right-12 top-20 glass-card p-4 rounded-xl max-w-[200px] animate-float-delayed z-20 hidden lg:block">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <TrendingUp size={16} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Efficiency</p>
                  <p className="text-sm font-bold text-slate-800">+24%</p>
                </div>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[70%]"></div>
              </div>
            </div>

            <div className="absolute -left-12 bottom-32 glass-card p-4 rounded-xl animate-float z-20 hidden lg:block">
               <div className="flex items-center gap-3">
                 <div className="relative">
                   <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600">
                     <CheckCircle size={20} />
                   </div>
                   <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
                   </div>
                 </div>
                 <div>
                   <p className="text-sm font-bold text-slate-800">Case Synced</p>
                   <p className="text-xs text-slate-500">Just now</p>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Built for the modern clinic</h2>
            <p className="text-lg text-slate-600">Everything you need to manage your practice efficiently, securely, and without the administrative headache.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Clock, title: 'Real-Time Appointments', desc: 'Live updates powered by Supabase — no refresh required for the whole team.' },
              { icon: Activity, title: 'Smart Case Stages', desc: 'Track treatment progress from initial consultation to final completion effortlessly.' },
              { icon: Calendar, title: 'Auto Postponement', desc: 'Missed appointments? Future slots automatically shift to accommodate changes.' },
              { icon: ShieldCheck, title: 'Google Sign-In Only', desc: 'Secure, fast enterprise-grade login using your existing G-Suite accounts.' },
              { icon: Stethoscope, title: 'Calendar Sync', desc: 'Unified daily, weekly, and monthly views designed specifically for doctors.' },
              { icon: Lock, title: 'Secure by Design', desc: 'Row Level Security, encrypted data, and HIPAA-friendly architecture.' },
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-blue-100 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-slate-50 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-white to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Streamlined workflow in 3 simple steps</h2>
              <p className="text-lg text-slate-600 mb-10">Stop wrestling with paper files and clunky software. CareFlow is designed to get out of your way.</p>
              
              <div className="space-y-8">
                {[
                  { step: '01', title: 'Sign in with Google', desc: 'No new passwords to remember. Instant secure access.' },
                  { step: '02', title: 'Create Cases', desc: 'Patient profiles and appointment slots set up in seconds.' },
                  { step: '03', title: 'Track Live', desc: 'Watch as your team updates status in real-time across devices.' }
                ].map((item) => (
                  <div key={item.step} className="flex gap-5">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-white border border-blue-100 flex items-center justify-center font-bold text-blue-600 shadow-sm">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 mb-1">{item.title}</h4>
                      <p className="text-slate-600">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/5 blur-3xl rounded-full"></div>
              <div className="relative glass-card p-2 rounded-2xl border border-white/50 shadow-2xl skew-y-3 transform hover:skew-y-2 transition-all duration-500">
                <div className="aspect-[4/3] bg-slate-100 rounded-xl overflow-hidden relative">
                   <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
                      <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto flex items-center justify-center text-blue-600 animate-pulse">
                          <Activity size={32} />
                        </div>
                        <p className="text-slate-400 font-medium">Syncing Clinical Data...</p>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-24 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center mb-16">
             <h2 className="text-3xl font-bold text-slate-900">Who uses CareFlow?</h2>
           </div>
           
           <div className="grid md:grid-cols-4 gap-6">
             {['Dental Clinics', 'Private Practitioners', 'Multi-doctor Clinics', 'Specialists'].map((useCase) => (
               <div key={useCase} className="p-6 text-center border border-slate-100 rounded-xl bg-slate-50 hover:bg-white hover:shadow-lg hover:border-blue-100 transition-all">
                 <div className="w-10 h-10 mx-auto bg-teal-100 rounded-full flex items-center justify-center text-teal-600 mb-4">
                   <CheckCircle size={18} />
                 </div>
                 <h4 className="font-semibold text-slate-800">{useCase}</h4>
               </div>
             ))}
           </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-600 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-teal-600 rounded-full blur-[100px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-3xl font-bold text-center mb-16">Loved by modern practitioners</h2>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
             <div className="bg-slate-800/50 backdrop-blur-md p-8 rounded-2xl border border-slate-700">
               <div className="flex gap-1 mb-4">
                 {[1,2,3,4,5].map(s => <div key={s} className="w-4 h-4 text-amber-400 fill-current">★</div>)}
               </div>
               <p className="text-lg text-slate-200 mb-6">“CareFlow changed how we manage appointments. Everything updates live, so my receptionist and I are always on the same page without calling each other.”</p>
               <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">DA</div>
                 <div>
                   <p className="font-semibold text-white">Dr. Anil</p>
                   <p className="text-sm text-slate-400">Dental Surgeon</p>
                 </div>
               </div>
             </div>

             <div className="bg-slate-800/50 backdrop-blur-md p-8 rounded-2xl border border-slate-700">
               <div className="flex gap-1 mb-4">
                 {[1,2,3,4,5].map(s => <div key={s} className="w-4 h-4 text-amber-400 fill-current">★</div>)}
               </div>
               <p className="text-lg text-slate-200 mb-6">“No more rescheduling chaos. CareFlow handles the logic automatically when a patient cancels, shifting the slots instantly.”</p>
               <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold">SM</div>
                 <div>
                   <p className="font-semibold text-white">Sarah Miller</p>
                   <p className="text-sm text-slate-400">Clinic Owner</p>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
           <div className="inline-block p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-8">
              <div className="flex items-center justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                 {/* Mock Trust Badges */}
                 <div className="flex items-center gap-2"><Lock size={16}/> <span className="font-bold">GDPR Ready</span></div>
                 <div className="flex items-center gap-2"><ShieldCheck size={16}/> <span className="font-bold">HIPAA Friendly</span></div>
                 <div className="flex items-center gap-2"><div className="w-4 h-4 bg-slate-800 rounded-sm"></div> <span className="font-bold">SOC2</span></div>
              </div>
           </div>
           
           <h3 className="text-xl font-semibold text-slate-800 mb-2">Enterprise-grade Security</h3>
           <p className="text-slate-500">Your patient data is encrypted and protected by industry-leading standards.</p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600">
           <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-teal-600 opacity-90"></div>
           {/* Abstract pattern */}
           <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-8 tracking-tight">Bring clarity to your <br/>clinical workflow today.</h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
             <Link to="/login" className="px-8 py-4 bg-white text-blue-600 rounded-full font-bold text-lg hover:bg-blue-50 transition-colors shadow-lg hover:shadow-xl">
               Start with Google
             </Link>
             <button className="px-8 py-4 bg-transparent border-2 border-white/30 text-white rounded-full font-bold text-lg hover:bg-white/10 transition-colors backdrop-blur-sm">
               Book a Demo
             </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 pt-16 pb-8 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center text-white">
                  <Activity size={20} />
                </div>
                <span className="text-xl font-bold text-slate-800">CareFlow</span>
              </div>
              <p className="text-slate-500 text-sm">
                The modern standard for clinical practice management.
              </p>
            </div>
            
            {[
               { title: 'Product', links: ['Features', 'Pricing', 'Docs', 'Changelog'] },
               { title: 'Company', links: ['About', 'Careers', 'Contact', 'Blog'] },
               { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'HIPAA'] }
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-bold text-slate-800 mb-4">{col.title}</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  {col.links.map(link => (
                    <li key={link}><a href="#" className="hover:text-blue-600 transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="pt-8 border-t border-slate-200 text-center text-slate-400 text-sm">
            <p>&copy; {new Date().getFullYear()} CareFlow Systems. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-t border-slate-200 pb-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-16">
          <a href="#" className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-blue-600 transition-colors">
            <Home size={20} className="mb-1" />
            <span className="text-[10px] font-medium">Home</span>
          </a>
          <a href="#features" className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-blue-600 transition-colors">
            <LayoutGrid size={20} className="mb-1" />
            <span className="text-[10px] font-medium">Features</span>
          </a>
          <a href="#testimonials" className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-blue-600 transition-colors">
            <MessageSquare size={20} className="mb-1" />
            <span className="text-[10px] font-medium">Stories</span>
          </a>
          
          <Sheet>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-blue-600 transition-colors">
                <Menu size={20} className="mb-1" />
                <span className="text-[10px] font-medium">Menu</span>
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px]  sm:w-[350px]">
              <SheetHeader className="text-left border-b border-slate-100 pb-6 mb-6">
                <SheetTitle className="flex items-center gap-2">
                   <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center text-white shadow-md">
                      <Activity size={20} />
                   </div>
                   <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-teal-500">
                    CareFlow
                   </span>
                </SheetTitle>
                <SheetDescription>
                  Manage patient cases and appointments without chaos.
                </SheetDescription>
              </SheetHeader>
              
              <div className="flex flex-col px-4 gap-6">
                <nav className="flex flex-col gap-4">
                  <a href="#features" className="text-lg font-medium text-slate-600 hover:text-blue-600 flex items-center gap-3">
                    <LayoutGrid size={20} /> Features
                  </a>
                  <a href="#how-it-works" className="text-lg font-medium text-slate-600 hover:text-blue-600 flex items-center gap-3">
                    <CheckCircle size={20} /> How it Works
                  </a>
                  <a href="#testimonials" className="text-lg font-medium text-slate-600 hover:text-blue-600 flex items-center gap-3">
                    <MessageSquare size={20} /> Testimonials
                  </a>
                </nav>
                
                <div className="mt-4 space-y-3">
                  <Link to="/signup" className="block text-center w-full bg-slate-900 text-white px-5 py-3 rounded-xl text-md font-medium hover:bg-slate-800 transition-all shadow-lg shadow-blue-500/20">
                      Get Started Free
                  </Link>
                  <Link to="/login" className="block text-center w-full bg-white text-slate-700 border border-slate-200 px-5 py-3 rounded-xl text-md font-medium hover:bg-slate-50 transition-all">
                      Log In
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;