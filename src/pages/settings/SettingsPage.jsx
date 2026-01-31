import React, { useState } from 'react';
import { 
  User, 
  Bell, 
  Shield, 
  Moon, 
  Globe, 
  LogOut, 
  ChevronRight,
  Camera,
  Mail,
  Smartphone
} from 'lucide-react';
import testData from '../../data/test.json';
import { Link } from 'react-router-dom';

const SettingsPage = () => {
  const user = testData.auth?.user || {};
  const doctor = testData.doctor || {};
  
  const [notifications, setNotifications] = useState({
      email: true,
      push: true,
      sms: false,
      marketing: false
  });

  const toggleNotification = (key) => {
      setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-6 md:p-10">
      
      {/* Header */}
      <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link to="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Settings</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Account Settings</h1>
          <p className="text-slate-500 mt-1">Manage your profile, preferences, and security.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Sidebar Menu */}
          <div className="space-y-2 lg:col-span-1">
              {[
                  { icon: User, label: 'Profile Information', active: true },
                  { icon: Bell, label: 'Notifications' },
                  { icon: Shield, label: 'Security & Privacy' },
                  { icon: Globe, label: 'Language & Region' },
                  { icon: Moon, label: 'Appearance' },
              ].map((item) => (
                  <button 
                    key={item.label}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        item.active 
                            ? 'bg-white shadow-sm text-blue-600 border border-blue-100 ring-2 ring-blue-500/5' 
                            : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                      <item.icon size={18} />
                      {item.label}
                  </button>
              ))}
              
              <div className="pt-8 mt-8 border-t border-slate-200">
                  <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                      <LogOut size={18} />
                      Sign Out
                  </button>
              </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-2 space-y-8">
              
              {/* Profile Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-lg font-bold text-slate-900">Profile Information</h2>
                      <button className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                          Edit Profile
                      </button>
                  </div>
                  
                  <div className="flex flex-col md:flex-row items-start gap-8">
                      <div className="relative group cursor-pointer">
                          <div className="w-24 h-24 rounded-full bg-slate-100 border-4 border-white shadow-md flex items-center justify-center text-3xl font-bold text-slate-400 overflow-hidden">
                              {doctor.name ? doctor.name.charAt(0) : 'U'}
                          </div>
                          <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Camera className="text-white" size={24} />
                          </div>
                      </div>
                      
                      <div className="flex-1 w-full grid md:grid-cols-2 gap-6">
                          <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Full Name</label>
                              <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm font-medium">
                                  {doctor.name || 'Dr. User'}
                              </div>
                          </div>
                           <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Specialization</label>
                              <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm font-medium">
                                  Prosthodontist
                              </div>
                          </div>
                           <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Email Address</label>
                              <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm font-medium flex items-center gap-2">
                                  <Mail size={14} className="text-slate-400" />
                                  {user.email || 'user@example.com'}
                              </div>
                          </div>
                           <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Phone Number</label>
                              <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm font-medium flex items-center gap-2">
                                  <Smartphone size={14} className="text-slate-400" />
                                  +91 98765 43210
                              </div>
                          </div>
                      </div>
                  </div>
              </div>

               {/* Notifications Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
                  <div className="mb-6">
                      <h2 className="text-lg font-bold text-slate-900">Notification Preferences</h2>
                      <p className="text-sm text-slate-500">Manage how you receive alerts and updates.</p>
                  </div>
                  
                  <div className="space-y-6">
                      {[
                          { id: 'email', label: 'Email Notifications', desc: 'Receive updates about appointments and case changes via email.' },
                          { id: 'push', label: 'Push Notifications', desc: 'Receive real-time alerts on your device.' },
                          { id: 'sms', label: 'SMS Alerts', desc: 'Get critical reminders via text message.' },
                          { id: 'marketing', label: 'Marketing & Tips', desc: 'Receive news, tips, and promotional offers.' },
                      ].map((item) => (
                          <div key={item.id} className="flex items-start justify-between">
                              <div>
                                  <h3 className="text-sm font-bold text-slate-800">{item.label}</h3>
                                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    checked={notifications[item.id]}
                                    onChange={() => toggleNotification(item.id)}
                                  />
                                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                              </label>
                          </div>
                      ))}
                  </div>
              </div>

          </div>
      </div>
    </div>
  );
};

export default SettingsPage;
