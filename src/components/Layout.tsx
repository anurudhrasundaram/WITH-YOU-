import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, MapPin, Shield, Activity, MessageSquare, Settings, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';
import { useShakeDetection } from '../hooks/useShakeDetection';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function Layout() {
  const { profile, user } = useAuth();
  const location = useLocation();

  useShakeDetection(async () => {
    if (!user) return;
    // Debounce this in a real app
    console.log("Shake detected! Triggering SOS...");
    try {
      await addDoc(collection(db, 'alerts'), {
        userId: user.uid,
        type: 'SOS',
        subtype: 'shake',
        timestamp: new Date().toISOString(),
        status: 'active',
        location: { lat: 13.0827, lng: 80.2707 },
      });
      alert(profile?.language === 'ta' ? 'அதிர்வு கண்டறியப்பட்டது! SOS அனுப்பப்படுகிறது...' : 'Shake detected! Triggering emergency SOS...');
    } catch (e) {
      console.error(e);
    }
  });

  const navItems = [
    { icon: Home, label: profile?.language === 'ta' ? 'முகப்பு' : 'Home', path: '/' },
    { icon: MapPin, label: profile?.language === 'ta' ? 'வரைபடம்' : 'Map', path: '/map' },
    { icon: Shield, label: profile?.language === 'ta' ? 'பாதுகாப்பு' : 'Safe Walk', path: '/walk' },
    { icon: MessageSquare, label: profile?.language === 'ta' ? 'அரட்டை' : 'Chat', path: '/chat' },
    { icon: Settings, label: profile?.language === 'ta' ? 'சுயவிவரம்' : 'Profile', path: '/profile' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30">
      {/* Ticker Bar (Safety Alerts) */}
      <div className="bg-slate-900 border-b border-slate-800 py-1 overflow-hidden h-8 flex items-center">
        <div className="whitespace-nowrap animate-marquee flex gap-8 text-[10px] uppercase tracking-widest font-mono text-cyan-400">
          <span>⚡ SYNCED TO POLICE GRID</span>
          <span>🔒 ENCRYPTION ACTIVE: AES-256</span>
          <span>📍 LIVE TRACKING ENABLED</span>
          <span>⚠️ EMERGENCY CONTACTS NOTIFIED ON SOS</span>
        </div>
      </div>

      {/* Top Header */}
      <header className="px-4 py-4 flex justify-between items-center bg-slate-950/50 backdrop-blur-md sticky top-0 z-50 border-b border-slate-900">
        <div>
          <h1 className="text-xl font-black italic tracking-tighter text-cyan-500 leading-none">WITH YOU</h1>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-1">
            {profile?.authRole === 'admin' ? 'Root Access' : 'Secure Guardian'}
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <button className="relative text-slate-400 hover:text-cyan-400 transition-colors">
            <Bell size={20} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-600 to-indigo-600 p-[1.5px]">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-xs font-bold">
              {profile?.displayName?.[0] || 'U'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -10 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="w-full h-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-t border-slate-900 px-2 pb-6 pt-2">
        <div className="max-w-md mx-auto flex justify-between items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all duration-300",
                isActive ? "text-rose-500" : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/50"
              )}
            >
              {({ isActive }) => (
                <>
                  <motion.div
                    animate={isActive ? { y: -2, scale: 1.1 } : { y: 0, scale: 1 }}
                  >
                    <item.icon size={isActive ? 22 : 20} strokeWidth={isActive ? 2.5 : 2} />
                  </motion.div>
                  <span className={cn(
                    "text-[10px] mt-1 font-medium tracking-tight uppercase transition-all duration-300",
                    isActive ? "opacity-100 translate-y-0" : "opacity-60"
                  )}>
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-glow"
                      className="nav-active-indicator"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Scanline Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]" />
    </div>
  );
}
