import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Map as MapIcon, Shield, Search, Filter, 
  MapPin, Hospital, User, Info, Navigation,
  LocateFixed, AlertCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

export default function SafetyMap() {
  const { profile } = useAuth();
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedPin, setSelectedPin] = useState<any>(null);

  const isTamil = profile?.language === 'ta';

  const pins = [
    { id: 1, type: 'safe', label: 'Anna Hospital', icon: Hospital, lat: 40, lng: 30, detail: 'Open 24/7 · Security Guard Present' },
    { id: 2, type: 'alert', label: 'Dark Spot Reported', icon: AlertCircle, lat: 60, lng: 55, detail: 'Poor lighting area · Last reported yesterday' },
    { id: 3, type: 'safe', label: 'Police Station', icon: Shield, lat: 25, lng: 70, detail: 'Immediate help node' },
    { id: 4, type: 'person', label: 'You are here', icon: User, lat: 52, lng: 44, detail: 'Securely synced to GPS' },
  ];

  const filters = [
    { id: 'all', label: isTamil ? 'அனைத்தும்' : 'ALL ENTITIES' },
    { id: 'safe', label: isTamil ? 'பாதுகாப்பு இடங்கள்' : 'SAFE NODES' },
    { id: 'alert', label: isTamil ? 'அறிவிப்புகள்' : 'THREATS' },
  ];

  const filteredPins = activeFilter === 'all' ? pins : pins.filter(p => p.type === activeFilter || p.type === 'person');

  return (
    <div className="h-full flex flex-col bg-slate-950 relative overflow-hidden">
      {/* Search Header */}
      <div className="px-6 py-4 space-y-4 bg-slate-950/50 backdrop-blur-md border-b border-slate-900 z-10">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            placeholder={isTamil ? "இடத்தைத் தேடுங்கள்..." : "Search coordinates or safe nodes..."}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-cyan-500 transition-all font-medium text-slate-200"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={cn(
                "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border shrink-0",
                activeFilter === f.id 
                  ? "bg-cyan-500 border-cyan-400 text-slate-950" 
                  : "bg-slate-900 border-slate-800 text-slate-500"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mock Map View */}
      <div className="flex-1 relative bg-slate-900/30">
        {/* Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[length:40px_40px]" />
        
        {/* Mock Map Elements */}
        {filteredPins.map((pin) => (
          <motion.button
            key={pin.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={() => setSelectedPin(pin)}
            style={{ left: `${pin.lng}%`, top: `${pin.lat}%` }}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-2xl border-2 shadow-2xl transition-all",
              pin.type === 'safe' ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" :
              pin.type === 'alert' ? "bg-rose-500/20 border-rose-500 text-rose-400" :
              "bg-cyan-500/20 border-cyan-500 text-cyan-400 glow-cyan z-20"
            )}
          >
            <pin.icon size={20} />
            
            {pin.type === 'person' && (
              <div className="absolute inset-0 rounded-2xl border-2 border-cyan-500 animate-ping opacity-50" />
            )}
          </motion.button>
        ))}

        {/* Legend / Overlay */}
        <div className="absolute bottom-6 right-6 flex flex-col gap-3">
          <button className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 text-cyan-400 flex items-center justify-center shadow-2xl active:scale-95 transition-transform">
             <LocateFixed size={24} />
          </button>
          <button className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 text-slate-400 flex items-center justify-center shadow-2xl active:scale-95 transition-transform">
             <Navigation size={24} />
          </button>
        </div>

        {/* Bottom Detail Panel */}
        <AnimatePresence>
          {selectedPin && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="absolute bottom-6 left-6 right-20 bg-slate-950/90 backdrop-blur-md border border-slate-800 p-4 rounded-3xl shadow-2xl z-40"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                   <div className={cn(
                     "w-10 h-10 rounded-2xl flex items-center justify-center border",
                     selectedPin.type === 'safe' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                     selectedPin.type === 'alert' ? "bg-rose-500/10 border-rose-500/20 text-rose-400" :
                     "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                   )}>
                      <selectedPin.icon size={20} />
                   </div>
                   <div>
                     <h3 className="text-sm font-black italic tracking-tighter text-white uppercase">{selectedPin.label}</h3>
                     <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">{selectedPin.type}</p>
                   </div>
                </div>
                <button 
                  onClick={() => setSelectedPin(null)}
                  className="text-slate-600 hover:text-slate-400"
                >
                  ✕
                </button>
              </div>
              <p className="text-xs text-slate-400 font-medium leading-relaxed mb-4">{selectedPin.detail}</p>
              <button className="w-full py-3 bg-cyan-600 text-white font-black text-[11px] rounded-xl uppercase tracking-widest hover:bg-cyan-500 transition-colors">
                {isTamil ? 'அங்கு செல்' : 'ROUTE TO NODE'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AR Guidance Hint */}
      <div className="absolute top-32 right-6 px-3 py-2 bg-slate-950/80 backdrop-blur border border-slate-800 rounded-xl flex items-center gap-2">
         <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
         <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AR Guidance Active</span>
      </div>
    </div>
  );
}
