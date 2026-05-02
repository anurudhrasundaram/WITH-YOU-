import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  User, Mail, Phone, Globe, Shield, Lock, 
  ChevronRight, LogOut, Moon, Bell, EyeOff,
  UserCheck, AlertCircle, Plus, Trash2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';

export default function Profile() {
  const { profile, user, logout, updateProfile } = useAuth();
  const [contacts, setContacts] = useState<any[]>([]);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });

  const isTamil = profile?.language === 'ta';

  React.useEffect(() => {
    if (user) fetchContacts();
  }, [user]);

  const fetchContacts = async () => {
    const q = query(collection(db, `users/${user?.uid}/emergencyContacts`));
    const querySnapshot = await getDocs(q);
    setContacts(querySnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const addContact = async () => {
    if (!user || !newContact.name || !newContact.phone) return;
    await addDoc(collection(db, `users/${user.uid}/emergencyContacts`), {
      ...newContact,
      userId: user.uid
    });
    setNewContact({ name: '', phone: '', relation: '' });
    setShowAddContact(false);
    fetchContacts();
  };

  const removeContact = async (id: string) => {
    await deleteDoc(doc(db, `users/${user?.uid}/emergencyContacts`, id));
    fetchContacts();
  };

  const sections = [
    {
      title: isTamil ? 'பயனர் அமைப்பு' : 'Identity Hub',
      items: [
        { icon: Globe, label: isTamil ? 'மொழி' : 'Language', detail: isTamil ? 'தமிழ்' : 'English', action: () => updateProfile({ language: isTamil ? 'en' : 'ta' }) },
        { icon: EyeOff, label: isTamil ? 'மறைக்கப்பட்ட பயன்முறை' : 'Stealth Mode', detail: profile?.isStealthMode ? 'ON' : 'OFF', action: () => updateProfile({ isStealthMode: !profile?.isStealthMode }) },
      ]
    },
    {
      title: isTamil ? 'பாதுகாப்பு & தனியுரிமை' : 'Security Layers',
      items: [
        { icon: Lock, label: isTamil ? 'அறிவியல் பூட்டு' : 'App Lock', detail: 'Biometric' },
        { icon: Shield, label: isTamil ? 'தனியுரிமை தரவு' : 'End-to-End Encryption', detail: 'ACTIVE' },
      ]
    }
  ];

  return (
    <div className="px-6 py-6 pb-32 space-y-8 max-w-2xl mx-auto">
      {/* Profile Header */}
      <div className="flex flex-col items-center">
        <div className="relative group">
          <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-cyan-500 to-indigo-600 p-[2px]">
            <div className="w-full h-full rounded-[30px] bg-slate-950 flex items-center justify-center overflow-hidden">
               {user?.photoURL ? (
                 <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
               ) : (
                 <User size={40} className="text-cyan-500" />
               )}
            </div>
          </div>
          <div className="absolute -bottom-1 -right-1 bg-cyan-500 text-slate-950 rounded-lg p-1.5 border-4 border-slate-950">
            <UserCheck size={14} />
          </div>
        </div>
        <h2 className="mt-4 text-2xl font-black italic tracking-tighter text-white uppercase">{profile?.displayName || 'Guardian User'}</h2>
        <p className="text-xs text-slate-500 font-mono tracking-widest uppercase">{profile?.uid?.slice(0, 12)}</p>
      </div>

      {/* Emergency Contacts */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
           <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{isTamil ? 'அவசர தொடர்புகள்' : 'EMERGENCY GRID'}</h3>
           <button 
             onClick={() => setShowAddContact(!showAddContact)}
             className="text-cyan-500 hover:text-cyan-400 transition-colors"
           >
             <Plus size={20} />
           </button>
        </div>

        <div className="grid gap-3">
          {contacts.map((contact) => (
            <div key={contact.id} className="bg-slate-900/50 border border-slate-800 p-4 rounded-3xl flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400">
                   <User size={20} />
                </div>
                <div>
                   <h4 className="text-sm font-bold text-slate-200 uppercase tracking-tight">{contact.name}</h4>
                   <p className="text-[10px] text-slate-500 font-mono tracking-wider">{contact.phone} · {contact.relation}</p>
                </div>
              </div>
              <button 
                onClick={() => removeContact(contact.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}

          {showAddContact && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="bg-slate-900 border border-cyan-500/30 p-4 rounded-3xl space-y-4"
            >
              <input 
                type="text" 
                placeholder={isTamil ? "பெயர்" : "Name"} 
                className="w-full bg-slate-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-1 ring-cyan-500"
                value={newContact.name}
                onChange={e => setNewContact({...newContact, name: e.target.value})}
              />
              <input 
                type="text" 
                placeholder={isTamil ? "தொலைபேசி எண்" : "Phone"} 
                className="w-full bg-slate-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-1 ring-cyan-500"
                value={newContact.phone}
                onChange={e => setNewContact({...newContact, phone: e.target.value})}
              />
              <input 
                type="text" 
                placeholder={isTamil ? "உறவு" : "Relation"} 
                className="w-full bg-slate-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-1 ring-cyan-500"
                value={newContact.relation}
                onChange={e => setNewContact({...newContact, relation: e.target.value})}
              />
              <button 
                onClick={addContact}
                className="w-full py-3 bg-cyan-500 text-slate-950 font-bold rounded-xl text-sm"
              >
                {isTamil ? "சேர்" : "ADD CONTACT"}
              </button>
            </motion.div>
          )}

          {contacts.length === 0 && !showAddContact && (
            <div className="bg-slate-900/30 border border-dashed border-slate-800 p-8 rounded-3xl flex flex-col items-center gap-2">
              <AlertCircle className="text-slate-700" size={32} />
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">{isTamil ? 'தொடர்புகள் இல்லை' : 'NO CONTACTS INITIALIZED'}</p>
            </div>
          )}
        </div>
      </section>

      {/* Settings Grid */}
      <div className="space-y-6">
        {sections.map((section) => (
          <div key={section.title} className="space-y-3">
             <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{section.title}</h3>
             <div className="bg-slate-900/50 border border-slate-800 rounded-[32px] overflow-hidden">
                {section.items.map((item, idx) => (
                  <button 
                    key={item.label}
                    onClick={item.action}
                    className={cn(
                      "w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800 transition-colors text-left",
                      idx !== section.items.length - 1 && "border-b border-slate-800"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 transition-colors">
                        <item.icon size={20} />
                      </div>
                      <span className="text-sm font-semibold tracking-tight uppercase">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <span className={cn(
                         "text-[10px] uppercase font-mono tracking-widest",
                         item.detail === 'ON' || item.detail === 'ACTIVE' ? "text-cyan-400" : "text-slate-500"
                       )}>
                         {item.detail}
                       </span>
                       <ChevronRight size={16} className="text-slate-700" />
                    </div>
                  </button>
                ))}
             </div>
          </div>
        ))}
      </div>

      {/* Logout */}
      <button 
        onClick={logout}
        className="w-full bg-rose-500/5 border border-rose-500/20 text-rose-500 font-black py-4 rounded-[32px] flex items-center justify-center gap-3 hover:bg-rose-500/10 transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-xs"
      >
        <LogOut size={16} />
        {isTamil ? 'வெளியேறு' : 'TERMINATE SESSION'}
      </button>

      <div className="text-center">
         <p className="text-[9px] text-slate-700 uppercase font-mono tracking-widest">
           v2.4.0-STABLE · BUILD 9021 · ASIAN NODES ACTIVE
         </p>
      </div>
    </div>
  );
}
