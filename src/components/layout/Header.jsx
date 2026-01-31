import React, { useState } from 'react';
import { 
  Activity, 
  Menu, 
  X, 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Stethoscope, 
  MessageSquare, 
  Settings, 
  Bell, 
  LogOut
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Appointments', href: '/appointments', icon: Calendar },
        { name: 'Patients', href: '/patients', icon: Users },
        { name: 'Treatments', href: '/treatments', icon: Stethoscope },
        { name: 'Messages', href: '/messages', icon: MessageSquare },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const isActive = (path) => {
        return location.pathname === path || location.pathname.startsWith(`${path}/`);
    };

    return (
        <>
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm print:hidden">
                <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link to="/dashboard" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
                                <Activity size={20} />
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-teal-500">
                                CareFlow
                            </span>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden md:flex items-center space-x-1">
                            {navigation.map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className={`
                                        flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors
                                        ${isActive(item.href) 
                                            ? 'bg-blue-50 text-blue-600' 
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                                    `}
                                >
                                    <item.icon size={18} className="mr-2" />
                                    {item.name}
                                </Link>
                            ))}
                        </nav>

                        {/* User Profile & Notifications */}
                        <div className="flex items-center gap-4">
                            <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                <Bell size={20} />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                            </button>
                            
                            <div className="h-6 w-[1px] bg-slate-200 hidden md:block"></div>

                            <div className="flex items-center gap-3 pl-2 md:border-none border-l border-slate-200">
                                 <div className="text-right hidden lg:block">
                                     <p className="text-sm font-bold text-slate-800 leading-none">Dr. Suresh</p>
                                     <p className="text-xs text-slate-500 mt-1">Orthodontist</p>
                                 </div>
                                 <button className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold hover:ring-2 hover:ring-blue-100 transition-all">
                                     DS
                                 </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Overlay for "More" */}
                {isMenuOpen && (
                    <div className="md:hidden fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)}>
                        <div 
                            className="absolute bottom-24 right-4 left-4 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 animate-in slide-in-from-bottom-5 duration-300"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="grid grid-cols-2 gap-3">
                                <Link 
                                    to="/messages" 
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 hover:bg-blue-50 transition-colors"
                                >
                                    <MessageSquare size={24} className="text-slate-600 mb-2" />
                                    <span className="text-xs font-semibold text-slate-700">Messages</span>
                                </Link>
                                <Link 
                                    to="/settings" 
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 hover:bg-blue-50 transition-colors"
                                >
                                    <Settings size={24} className="text-slate-600 mb-2" />
                                    <span className="text-xs font-semibold text-slate-700">Settings</span>
                                </Link>
                                <button className="col-span-2 flex items-center justify-center gap-2 p-3 text-red-600 bg-red-50 rounded-xl font-medium text-sm">
                                    <LogOut size={16} /> Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </header>

            {/* Futuristic Mobile Bottom Navigation */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-900/95 backdrop-blur-xl rounded-t-2xl shadow-[0_-5px_20px_rgba(0,0,0,0.3)] z-50 flex items-center justify-between px-8 border-t border-white/10">
                {navigation.slice(0, 5).map((item) => {
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            className="relative flex flex-col items-center justify-center w-12 h-full group"
                        >
                            {/* Active Light Effect */}
                            {active && (
                                <span className="absolute -top-3 w-8 h-1 bg-gradient-to-r from-blue-400 to-teal-400 rounded-b-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
                            )}
                            
                            <div className={`
                                transition-all duration-300 transform
                                ${active ? '-translate-y-1 text-white' : 'text-slate-400 group-hover:text-slate-200'}
                            `}>
                                <item.icon size={24} strokeWidth={active ? 2.5 : 2} />
                            </div>
                            
            
                        </Link>
                    );
                })}

            </div>
        </>
    );
};

export default Header;
