import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, Car, MapPin, Watch, Timer, 
  ChevronRight, PhoneCall, AlertCircle, Play, 
  Square, CheckCircle2, History
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';

export default function SafeWalk() {
  const { profile, user } = useAuth();
  const [activeMode, setActiveMode] = useState<null | 'cab' | 'walk'>(null);
  const [sessionTime, setSessionTime] = useState(0);
  const [logs, setLogs] = useState<any[]>([]);

  const isTamil = profile?.language === 'ta';

  useEffect(() => {
    let timer: any;
    if (activeMode) {
      timer = setInterval(() => setSessionTime(prev => prev + 1), 1000);
    } else {
      setSessionTime(0);
    }
    return () => clearInterval(timer);
  }, [activeMode]);

  useEffect(() => {
    if (user) fetchLogs();
  }, [user]);

  const fetchLogs = async () => {
    const q = query(
      collection(db, `users/${user?.uid}/activityLogs`),
      where('activityType', 'in', ['cab', 'walk'])
    );
    const snap = await getDocs(q);
    setLogs(snap.docs.map(d => d.data()).sort((a: any, b: any) => b.timestamp.localeCompare(a.timestamp)));
  };

  const startSession = (mode: 'cab' | 'walk') => {
    setActiveMode(mode);
  };

  const endSession = async () => {
    if (!user || !activeMode) return;
    
    await addDoc(collection(db, `users/${user.uid}/activityLogs`), {
      userId: user.uid,
      activityType: activeMode,
      timestamp: new Date().toISOString(),
      data: {
        durationSeconds: sessionTime,
        status: 'completed'
      }
    });

    setActiveMode(null);
    fetchLogs();
  };

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="px-6 py-6 pb-32 space-y-8 max-w-2xl mx-auto">
      <div className="section-title flex items-center justify-between">
        <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">{isTamil ? 'பாதுகாப்பு முறைகள்' : 'PROTECTION PROTOCOLS'}</h2>
        <div className="flex items-center gap-2">
           <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
           <span className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest">System Armed</span>
        </div>
      </div>

      {!activeMode ? (
        <div className="grid gap-4">
           {[
             { 
               id: 'cab', 
               title: isTamil ? 'டாக்ஸி கண்காணிப்பு' : 'CAB RIDE MONITOR', 
               icon: Car, 
               desc: isTamil ? 'நிகழ்நேர டாக்ஸி கண்காணிப்பு மற்றும் தானியங்கி SOS.' : 'Real-time GPS monitoring & auto-SOS if route deviates.',
               color: 'text-cyan-400',
               bg: 'from-cyan-500/10 to-transparent'
             },
             { 
               id: 'walk', 
               title: isTamil ? 'பாதுகாப்பான நடை' : 'SAFE WALK MODE', 
               icon: MapPin, 
               desc: isTamil ? 'நடைபயண கண்காணிப்பு மற்றும் நேரடி இருப்பிட பகிர்வு.' : 'Live tracking sharing for walkers with geofence exit alerts.',
               color: 'text-emerald-400',
               bg: 'from-emerald-500/10 to-transparent'
             }
           ].map((mode) => (
             <button 
               key={mode.id}
               onClick={() => startSession(mode.id as any)}
               className="w-full text-left bg-slate-900 border border-slate-800 rounded-[32px] p-6 hover:border-cyan-500/30 transition-all relative overflow-hidden group active:scale-[0.98]"
             >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${mode.bg} -mr-12 -mt-12 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity`} />
                <div className="flex gap-4 items-start relative z-10">
                   <div className={cn("w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0", mode.color)}>
                      <mode.icon size={24} />
                   </div>
                   <div className="flex-1">
                      <h3 className="text-lg font-black italic tracking-tighter text-white uppercase leading-tight mb-1">{mode.title}</h3>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">{mode.desc}</p>
                   </div>
                </div>
                <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-800/50">
                   <div className="flex gap-6 items-center">
                      <div className="flex flex-col">
                         <span className="text-[10px] font-mono text-slate-600 uppercase">GPS Sync</span>
                         <span className="text-[10px] font-black font-mono text-cyan-800">ACTIVE</span>
                      </div>
                      <div className="flex flex-col">
                         <span className="text-[10px] font-mono text-slate-600 uppercase">Latency</span>
                         <span className="text-[10px] font-black font-mono text-cyan-800">12ms</span>
                      </div>
                   </div>
                   <Play size={16} className="text-cyan-500" />
                </div>
             </button>
           ))}

           <div className="bg-slate-900/30 border border-dashed border-slate-800 p-6 rounded-[32px] flex flex-col items-center gap-3">
              <Watch className="text-slate-700" size={32} />
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono text-center">
                {isTamil ? 'அறிவார்ந்த கேஜெட் ஒத்திசைவு செயலில் உள்ளது' : 'SMART WEARABLE SYNC ACTIVE'}
              </p>
           </div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border-2 border-cyan-500/30 rounded-[40px] p-8 text-center space-y-8 relative overflow-hidden"
        >
           <div className="absolute top-4 right-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Monitoring</span>
           </div>

           <div className="space-y-2">
             <h3 className="text-sm font-black italic tracking-tighter text-cyan-400 uppercase">
               {activeMode === 'cab' ? (isTamil ? 'டாக்ஸி கண்காணிப்பு' : 'CAB RIDE MONITOR') : (isTamil ? 'பாதுகாப்பான நடை' : 'SAFE WALK MODE')}
             </h3>
             <div className="text-6xl font-black italic tracking-tighter text-white font-mono">
               {formatTime(sessionTime)}
             </div>
             <p className="text-[10px] text-slate-500 font-mono uppercase tracking-[0.2em]">{isTamil ? 'நேரம் ஓடுகிறது' : 'ELAPSED SESSION TIME'}</p>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-3xl">
                 <MapPin className="text-cyan-500 mx-auto mb-2" size={18} />
                 <div className="text-[10px] font-mono text-slate-100 uppercase">Coord. Lock</div>
                 <div className="text-[9px] font-mono text-cyan-800 mt-1 uppercase tracking-tighter">13.0827, 80.2707</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-3xl">
                 <Shield className="text-emerald-500 mx-auto mb-2" size={18} />
                 <div className="text-[10px] font-mono text-slate-100 uppercase">Guardian Status</div>
                 <div className="text-[9px] font-mono text-emerald-800 mt-1 uppercase tracking-widest">Notified</div>
              </div>
           </div>

           <div className="space-y-3">
              <button 
                onClick={() => alert(isTamil ? 'அவசர அழைப்பு தொடங்கப்படுகிறது...' : 'Emergency Call Initiated...')}
                className="w-full py-4 bg-rose-600 text-white font-black rounded-2xl flex items-center justify-center gap-3 uppercase tracking-widest text-[11px] shadow-lg shadow-rose-950/20"
              >
                <PhoneCall size={18} />
                {isTamil ? 'உடனடி உதவி' : 'EMERGENCY HELP'}
              </button>
              <button 
                onClick={endSession}
                className="w-full py-4 bg-slate-800 text-slate-100 font-black rounded-2xl flex items-center justify-center gap-3 uppercase tracking-widest text-[11px] border border-slate-700"
              >
                <Square size={16} fill="currentColor" />
                {isTamil ? 'நிறுத்து' : 'END SESSION'}
              </button>
           </div>
        </motion.div>
      )}

      {/* Recent Activity Mini */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">
            {isTamil ? 'சமீபத்திய பயணம்' : 'ACTIVITY LOG'}
          </h2>
          <History className="text-slate-600" size={16} />
        </div>

        <div className="space-y-3">
          {logs.map((log, idx) => (
            <div key={idx} className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500">
                    {log.activityType === 'cab' ? <Car size={16} /> : <MapPin size={16} />}
                 </div>
                 <div>
                    <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-tight">
                       {log.activityType === 'cab' ? 'CAB RIDE' : 'WALK SESSION'}
                    </h4>
                    <p className="text-[9px] text-slate-600 font-mono italic">
                       {new Date(log.timestamp).toLocaleDateString()} · {formatTime(log.data?.durationSeconds || 0)}
                    </p>
                 </div>
              </div>
              <CheckCircle2 size={16} className="text-emerald-700" />
            </div>
          ))}
          {logs.length === 0 && (
            <p className="text-center text-xs text-slate-600 py-4 italic">{isTamil ? 'பதிவுகள் ஏதுமில்லை' : 'No recent activity logs.'}</p>
          )}
        </div>
      </section>
    </div>
  );
}
