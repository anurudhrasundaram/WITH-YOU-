import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, AlertTriangle, MapPin, Zap, ChevronRight, Activity, Battery, Wifi } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function Dashboard() {
  const { profile, user } = useAuth();
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const navigate = useNavigate();

  const isTamil = profile?.language === 'ta';

  useEffect(() => {
    let timer: any;
    if (sosActive && sosCountdown > 0) {
      timer = setInterval(() => {
        setSosCountdown(prev => prev - 1);
      }, 1000);
    } else if (sosActive && sosCountdown === 0) {
      triggerSOS();
      setSosActive(false);
      setSosCountdown(5);
    }
    return () => clearInterval(timer);
  }, [sosActive, sosCountdown]);

  const triggerSOS = async () => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'alerts'), {
        userId: user.uid,
        type: 'SOS',
        timestamp: new Date().toISOString(),
        status: 'active',
        location: { lat: 13.0827, lng: 80.2707 }, // Mock location for Chennai
      });
      alert(isTamil ? 'அவசர உதவி எச்சரிக்கை அனுப்பப்பட்டது!' : 'Emergency SOS Alert Triggered!');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="px-6 py-6 space-y-8 pb-32">
      {/* Status Bar */}
      <section className="grid grid-cols-3 gap-4">
        {[
          { icon: Battery, label: 'PWR', val: '92%', col: 'text-emerald-500' },
          { icon: Wifi, label: 'NET', val: 'SECURE', col: 'text-cyan-500' },
          { icon: Zap, label: 'SYNC', val: 'LIVE', col: 'text-cyan-500' },
        ].map((item) => (
          <div key={item.label} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 flex flex-col items-center gap-1">
            <item.icon size={12} className={item.col} />
            <span className="text-[10px] text-slate-500 font-mono tracking-widest">{item.label}</span>
            <span className="text-xs font-bold font-mono">{item.val}</span>
          </div>
        ))}
      </section>

      {/* Main SOS Trigger */}
      <section className="flex flex-col items-center justify-center py-10 relative">
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
          <div className="w-80 h-80 rounded-full bg-cyan-500/10 animate-pulse" />
        </div>

        <button
          onClick={() => setSosActive(!sosActive)}
          className={`relative z-10 w-44 h-44 rounded-full flex items-center justify-center transition-all duration-500 ${
            sosActive ? 'sos-gradient scale-110 glow-red' : 'bg-slate-900 border-4 border-slate-800'
          }`}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            {sosActive && (
              <div className="absolute inset-0 rounded-full border-4 border-rose-500 animate-ping opacity-20" />
            )}
            <div className="flex flex-col items-center gap-2">
              <span className={`text-5xl font-black italic tracking-tighter ${sosActive ? 'text-white' : 'text-slate-700'}`}>
                {sosActive ? sosCountdown : 'SOS'}
              </span>
              <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${sosActive ? 'text-rose-200' : 'text-slate-500'}`}>
                {sosActive ? (isTamil ? 'உடனடி உதவி' : 'EMERGENCY') : (isTamil ? 'உதவி' : 'TRIGGER')}
              </span>
            </div>
          </div>
        </button>
        
        <p className="mt-8 text-center px-8 text-xs text-slate-400 font-medium leading-relaxed">
          {sosActive 
            ? (isTamil ? 'அவசர தொடர்புகளுக்கு தெரியப்படுத்த மீண்டும் ஒருமுறை அழுத்தவும்' : 'Tap SOS again to cancel countdown. Emergency contacts will be notified.')
            : (isTamil ? 'ஆபத்து நேரத்தில் SOS பட்டனை அழுத்தவும்' : 'In danger? Press and hold or double-tap to initiate immediate response.')}
        </p>
      </section>

      {/* Quick Stats Grid */}
      <section className="grid grid-cols-2 gap-4">
        <div className="bg-[#2a2a32] border border-[#3a3a42] p-4 rounded-3xl group hover:border-cyan-500/30 transition-all cursor-pointer overflow-hidden relative">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Activity size={40} className="text-cyan-500" />
           </div>
           <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
             {isTamil ? 'பாதுகாப்பு நிலை' : 'SAFETY STATUS'}
           </h3>
           <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black italic tracking-tighter text-emerald-400">SAFE</span>
           </div>
           <div className="mt-4 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-emerald-500/70 uppercase">Secure Zone</span>
           </div>
        </div>

        <div 
          onClick={() => navigate('/map')}
          className="bg-[#2a2a32] border border-[#3a3a42] p-4 rounded-3xl group hover:border-cyan-500/30 transition-all cursor-pointer overflow-hidden relative"
        >
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <MapPin size={40} className="text-cyan-500" />
           </div>
           <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
             {isTamil ? 'நேரடி இடம்' : 'LIVE LOCATION'}
           </h3>
           <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black italic tracking-tighter text-cyan-400">HOME</span>
           </div>
           <div className="mt-4 flex items-center gap-2">
              <ChevronRight size={14} className="text-slate-600" />
              <span className="text-[10px] font-mono text-slate-500 uppercase">View Map</span>
           </div>
        </div>
      </section>

      {/* Alerts Feed Short */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">
            {isTamil ? 'சமீபத்திய அறிவிப்புகள்' : 'RECENT INTELLIGENCE'}
          </h2>
          <span className="text-[10px] font-bold text-rose-800 uppercase cursor-pointer hover:text-rose-600 transition-colors">
            {isTamil ? 'அனைத்தையும் காண்க' : 'HISTORY'}
          </span>
        </div>
        
        <div className="space-y-3">
          {[
            { tag: 'Geofence', msg: 'Aureya Shri entered HOME zone.', time: '2m ago', col: 'text-emerald-500', bg: 'bg-[#2a2a32]' },
            { tag: 'Device', msg: 'Battery low: Aarush (15%)', time: '12m ago', col: 'text-rose-500', bg: 'bg-[#2a2a32]' },
            { tag: 'Safety', msg: 'Dark spot detected near current route.', time: '1h ago', col: 'text-amber-500', bg: 'bg-[#2a2a32]' },
          ].map((alert, idx) => (
            <div key={idx} className={`${alert.bg} border border-[#3a3a42] p-4 rounded-2xl flex items-center gap-4`}>
              <div className={`w-1 h-8 rounded-full ${alert.col.replace('text', 'bg')}`} />
              <div className="flex-1">
                 <div className="flex justify-between items-start mb-1">
                   <span className={`text-[10px] font-black uppercase tracking-widest ${alert.col}`}>{alert.tag}</span>
                   <span className="text-[9px] text-slate-600 font-mono">{alert.time}</span>
                 </div>
                 <p className="text-xs text-slate-300 font-medium leading-tight">{alert.msg}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
