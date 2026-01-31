import React, { useState } from 'react';
import { 
  Search, 
  MoreVertical, 
  Phone, 
  Video, 
  Send, 
  Paperclip,
  Smile,
  Check,
  CheckCheck
} from 'lucide-react';
import testData from '../../data/test.json';
import { Link } from 'react-router-dom';

const MessagesPage = () => {
  const [activeChat, setActiveChat] = useState(0);
  
  // Mock conversations based on patients in testData
  const conversations = testData.cases ? testData.cases.slice(0, 5).map((c, i) => ({
      id: i,
      name: c.patient_name,
      lastMessage: "Dr. Suresh, when is my next appointment?",
      time: "10:30 AM",
      unread: i === 0 ? 2 : 0,
      avatarColor: ['bg-blue-100 text-blue-600', 'bg-teal-100 text-teal-600', 'bg-amber-100 text-amber-600', 'bg-indigo-100 text-indigo-600'][i % 4],
      messages: [
          { id: 1, sender: 'them', text: "Hello Dr., I have a quick question.", time: "10:00 AM" },
          { id: 2, sender: 'me', text: "Hi, sure. How can I help you?", time: "10:05 AM" },
          { id: 3, sender: 'them', text: "When is my next appointment?", time: "10:30 AM" },
      ]
  })) : [];

  return (
    <div className="h-screen bg-slate-50 font-sans text-slate-900 flex overflow-hidden">
        
        {/* Sidebar List */}
        <div className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col h-full z-10">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">Messages</h2>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Send size={18} />
                </div>
            </div>
            
            <div className="p-4">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search messages..." 
                      className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {conversations.map((chat, idx) => (
                    <div 
                        key={chat.id} 
                        onClick={() => setActiveChat(idx)}
                        className={`p-4 flex gap-3 cursor-pointer transition-colors border-b border-slate-50 hover:bg-slate-50 ${
                            activeChat === idx ? 'bg-blue-50/50' : ''
                        }`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${chat.avatarColor}`}>
                            {chat.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline mb-1">
                                <h3 className={`font-semibold text-sm truncate ${activeChat === idx ? 'text-blue-700' : 'text-slate-900'}`}>
                                    {chat.name}
                                </h3>
                                <span className="text-xs text-slate-400">{chat.time}</span>
                            </div>
                            <p className={`text-sm truncate ${chat.unread > 0 ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>
                                {chat.lastMessage}
                            </p>
                        </div>
                         {chat.unread > 0 && (
                             <div className="flex flex-col justify-center">
                                <span className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                                    {chat.unread}
                                </span>
                             </div>
                         )}
                    </div>
                ))}
            </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col h-full bg-slate-50 ${activeChat === null ? 'hidden md:flex' : 'flex'}`}>
            
            {/* Chat Header */}
            <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${conversations[activeChat]?.avatarColor}`}>
                        {conversations[activeChat]?.name.charAt(0)}
                    </div>
                    <div>
                         <h3 className="font-bold text-slate-900">{conversations[activeChat]?.name}</h3>
                         <div className="flex items-center gap-1.5">
                             <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                             <span className="text-xs text-slate-500">Online</span>
                         </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                    <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Phone size={20} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Video size={20} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                        <MoreVertical size={20} />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                 {/* Date divider */}
                 <div className="flex justify-center">
                    <span className="px-3 py-1 bg-slate-100 rounded-full text-xs text-slate-500 font-medium">Today</span>
                 </div>

                 {conversations[activeChat]?.messages.map((msg) => (
                     <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                         <div className={`max-w-md px-4 py-3 rounded-2xl shadow-sm text-sm ${
                             msg.sender === 'me' 
                                ? 'bg-blue-600 text-white rounded-br-none' 
                                : 'bg-white text-slate-800 rounded-bl-none border border-slate-100'
                         }`}>
                             <p>{msg.text}</p>
                             <div className={`text-[10px] mt-1 text-right flex items-center justify-end gap-1 ${
                                 msg.sender === 'me' ? 'text-blue-100' : 'text-slate-400'
                             }`}>
                                 {msg.time}
                                 {msg.sender === 'me' && <CheckCheck size={12} />}
                             </div>
                         </div>
                     </div>
                 ))}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200">
                <div className="flex items-end gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400 transition-all">
                    <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
                        <Paperclip size={20} />
                    </button>
                    <textarea 
                        className="flex-1 bg-transparent border-none focus:ring-0 resize-none text-sm text-slate-800 max-h-32 py-2" 
                        placeholder="Type a message..."
                        rows={1}
                        style={{ minHeight: '40px' }}
                    />
                    <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
                        <Smile size={20} />
                    </button>
                    <button className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md transition-colors">
                        <Send size={18} />
                    </button>
                </div>
            </div>

        </div>

    </div>
  );
};

export default MessagesPage;
