import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { Shield, Lock, Zap, EyeOff } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function Login() {
  const { login, user, loading } = useAuth();

  if (user) return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-[#0f0f12] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-rose-600/5 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-cyan-600/5 blur-[120px] rounded-full" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm z-10"
      >
        <div className="text-center mb-12">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 bg-[#1c1c22] border border-[#2a2a30] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]"
          >
            <Shield className="text-white" size={32} strokeWidth={1.5} />
          </motion.div>
          <h1 className="text-4xl font-black italic tracking-tighter text-white">WITH YOU</h1>
          <p className="text-[#888] text-sm mt-3 font-medium tracking-tight">Your Digital Guardian. Secure. Private.</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={login}
            disabled={loading}
            className="w-full bg-white text-slate-950 font-bold py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-100 transition-all active:scale-[0.98] disabled:opacity-50 shadow-xl"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" referrerPolicy="no-referrer" />
            Sign in with Google
          </button>
          
          <div className="flex items-center gap-4 py-4">
            <div className="flex-1 h-[1px] bg-[#2a2a30]" />
            <span className="text-[10px] uppercase tracking-widest text-[#666] font-bold">Secure Access</span>
            <div className="flex-1 h-[1px] bg-[#2a2a30]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Zap, label: 'Instant SOS' },
              { icon: Lock, label: 'End-to-End' },
              { icon: EyeOff, label: 'Stealth Mode' },
              { icon: Shield, label: 'Real-time' },
            ].map((feature) => (
              <div key={feature.label} className="bg-[#2a2a32] border border-[#3a3a42] p-3 rounded-xl flex flex-col items-center gap-2 group hover:border-rose-500/30 transition-colors">
                <feature.icon className="text-[#666] group-hover:text-rose-500 transition-colors" size={18} />
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#888]">{feature.label}</span>
              </div>
            ))}
          </div>
        </div>

        <footer className="mt-12 text-center">
          <p className="text-[10px] text-[#666] uppercase tracking-widest font-mono">
            By signing in, you agree to our <br/>
            <span className="text-rose-900 hover:text-rose-600 cursor-pointer transition-colors">Safety Protocols & Protection Terms</span>
          </p>
        </footer>
      </motion.div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none" />
    </div>
  );
}
