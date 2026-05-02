import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Activity as ActivityIcon, Calendar, Clock, Lock, 
  ChevronRight, Pill, User, AlertCircle, TrendingUp
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

export default function Activity() {
  const { profile, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'safety' | 'health'>('safety');
  const [logs, setLogs] = useState<any[]>([]);

  const isTamil = profile?.language === 'ta';

  useEffect(() => {
    if (user) fetchLogs();
  }, [user, activeTab]);

  const fetchLogs = async () => {
    const q = query(
      collection(db, `users/${user?.uid}/activityLogs`),
      orderBy('timestamp', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    setLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  return (
    <div className="px-6 py-6 pb-32 space-y-8 max-w-2xl mx-auto">
      <div className="flex justify-between items-center bg-slate-900 p-1 rounded-2xl border border-slate-800">
        <button 
          onClick={() => setActiveTab('safety')}
          className={cn(
            "flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            activeTab === 'safety' ? "bg-cyan-500 text-slate-950" : "text-slate-500"
          )}
        >
          {isTamil ? 'பாதுகாப்பு பதிவுகள்' : 'SAFETY FEED'}
        </button>
        <button 
          onClick={() => setActiveTab('health')}
          className={cn(
            "flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            activeTab === 'health' ? "bg-cyan-500 text-slate-950" : "text-slate-500"
          )}
        >
          {isTamil ? 'உடல்நலம்' : 'HEALTH TRACK'}
        </button>
      </div>

      {activeTab === 'safety' ? (
        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-6 opacity-10">
                <TrendingUp size={60} className="text-cyan-500" />
             </div>
             <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1 italic">Weekly Summary</p>
             <h3 className="text-2xl font-black italic tracking-tighter text-white">98% SECURE</h3>
             <div className="mt-4 flex gap-4">
                <div className="flex flex-col">
                   <span className="text-[14px] font-black italic tracking-tighter text-cyan-400 leading-none">12</span>
                   <span className="text-[9px] font-mono text-slate-600 uppercase">Monitored Trips</span>
                </div>
                <div className="h-4 w-[1px] bg-slate-800 self-center" />
                <div className="flex flex-col">
                   <span className="text-[14px] font-black italic tracking-tighter text-cyan-400 leading-none">0</span>
                   <span className="text-[9px] font-mono text-slate-600 uppercase">Alerts Triggered</span>
                </div>
             </div>
          </div>

          <div className="space-y-3">
             <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">{isTamil ? 'நிகழ்வுகள்' : 'EVENT CHRONOLOGY'}</h4>
             {logs.map((log) => (
                <div key={log.id} className="bg-slate-900 border border-slate-800 p-4 rounded-[24px] flex gap-4 items-center group hover:border-cyan-500/30 transition-all">
                  <div className="w-10 h-10 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0 group-hover:text-cyan-400">
                    <ActivityIcon size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h5 className="text-xs font-black uppercase tracking-widest text-slate-200">
                        {log.activityType} Session
                      </h5>
                      <span className="text-[9px] font-mono text-slate-600">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium">{new Date(log.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
             ))}
             {logs.length === 0 && (
               <div className="py-20 text-center opacity-30 select-none">
                  <AlertCircle size={40} className="mx-auto mb-4" />
                  <p className="text-[10px] uppercase font-mono tracking-widest">No Intelligence Data Found</p>
               </div>
             )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-5 space-y-4">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                   <Calendar size={20} />
                </div>
                <div>
                   <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{isTamil ? 'மாதவிடாய் சுழற்சி' : 'PERIOD CYCLE'}</h4>
                   <p className="text-xl font-black italic tracking-tighter text-white">DAY 14</p>
                   <p className="text-[9px] font-mono text-slate-600 uppercase mt-1">Next: June 12</p>
                </div>
             </div>
             <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-5 space-y-4">
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-500">
                   <Pill size={20} />
                </div>
                <div>
                   <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{isTamil ? 'மருந்து நினைவூட்டல்' : 'MEDICINE'}</h4>
                   <p className="text-xl font-black italic tracking-tighter text-white">ALL TAKEN</p>
                   <p className="text-[9px] font-mono text-slate-600 uppercase mt-1">Synced with Wearable</p>
                </div>
             </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-[32px] p-6 space-y-4">
             <div className="flex justify-between items-center">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">{isTamil ? 'சுகாதார பதிவுகள்' : 'HEALTH SNAPSHOT'}</h4>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             </div>
             <div className="grid grid-cols-2 gap-6">
                {[
                  { label: 'Avg Heart Rate', val: '72 BPM', icon: ActivityIcon },
                  { label: 'Sleep Quality', val: 'Deep (8h)', icon: Clock },
                  { label: 'Steps Count', val: '8,421', icon: TrendingUp },
                  { label: 'Stress Level', val: 'Optimal', icon: Shield },
                ].map((stat) => (
                  <div key={stat.label} className="flex gap-3">
                     <stat.icon size={16} className="text-slate-600 shrink-0 mt-0.5" />
                     <div>
                        <p className="text-[10px] text-slate-500 uppercase font-mono">{stat.label}</p>
                        <p className="text-sm font-bold text-slate-200">{stat.val}</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
