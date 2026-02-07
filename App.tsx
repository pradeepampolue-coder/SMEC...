
import React, { useState, useEffect } from 'react';
import { Section, User, Timetable, Gender, SharedResource, AppNotification } from './types';
import { SECTIONS } from './constants';
import { TimetableEditor } from './components/TimetableEditor';
import { TimetableView } from './components/TimetableView';
import { LabRequestPanel } from './components/LabRequestPanel';
import { InventorySection } from './components/InventorySection';
import { verifyIdCard } from './services/geminiService';

const ROLL_PREFIX = "25K81A";
const RESOURCE_EXPIRY_MS = 17 * 60 * 60 * 1000; // 17 hours in milliseconds

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [sharedResources, setSharedResources] = useState<SharedResource[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [view, setView] = useState<'home' | 'verification' | 'dashboard'>('home');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  // Load and initial cleanup
  useEffect(() => {
    const savedTimetables = localStorage.getItem('smec_ece_timetables');
    if (savedTimetables) setTimetables(JSON.parse(savedTimetables));

    const savedResources = localStorage.getItem('smec_ece_resources');
    if (savedResources) {
      const parsed: SharedResource[] = JSON.parse(savedResources);
      const validResources = parsed.filter(res => (Date.now() - res.timestamp) < RESOURCE_EXPIRY_MS);
      setSharedResources(validResources);
      if (validResources.length !== parsed.length) {
        localStorage.setItem('smec_ece_resources', JSON.stringify(validResources));
      }
    }

    const savedNotifications = localStorage.getItem('smec_ece_notifications');
    if (savedNotifications) setNotifications(JSON.parse(savedNotifications));
  }, []);

  // Real-time synchronization simulated via Storage Events (works across tabs)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'smec_ece_notifications' && e.newValue) {
        setNotifications(JSON.parse(e.newValue));
      }
      if (e.key === 'smec_ece_resources' && e.newValue) {
        setSharedResources(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('userName') as string;
    const section = formData.get('section') as Section;
    const rollSuffix = formData.get('rollSuffix') as string;
    const gender = formData.get('gender') as Gender;

    if (!name || !section || !rollSuffix || !gender) return;

    const rollNumber = `${ROLL_PREFIX}${rollSuffix.toUpperCase()}`;
    const sectionHasTimetable = timetables.some(t => t.section === section);
    
    setUser({ 
      name, 
      section, 
      rollNumber, 
      gender,
      isVerified: false, 
      isFirstPoster: !sectionHasTimetable 
    });
    setView('verification');
  };

  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsVerifying(true);
    setVerificationError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const result = await verifyIdCard(base64, user.name, user.rollNumber);
          if (result.isVerified) {
            setUser({ ...user, isVerified: true });
            setView('dashboard');
          } else {
            setVerificationError(result.errorMessage || "ID details do not match your input.");
          }
        } catch (err: any) {
          setVerificationError(err.message);
        } finally {
          setIsVerifying(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setVerificationError("Failed to read image file.");
      setIsVerifying(false);
    }
  };

  const saveTimetable = (newTimetable: Timetable) => {
    const updated = [...timetables, newTimetable];
    setTimetables(updated);
    localStorage.setItem('smec_ece_timetables', JSON.stringify(updated));
    if (user) setUser({ ...user, isFirstPoster: false });
  };

  const handleShareResource = (resource: SharedResource) => {
    const updated = [resource, ...sharedResources].filter(res => (Date.now() - res.timestamp) < RESOURCE_EXPIRY_MS);
    setSharedResources(updated);
    localStorage.setItem('smec_ece_resources', JSON.stringify(updated));
  };

  const handleBroadcast = (notification: AppNotification) => {
    const updated = [notification, ...notifications];
    setNotifications(updated);
    localStorage.setItem('smec_ece_notifications', JSON.stringify(updated));
  };

  const clearNotifications = () => {
    setNotifications([]);
    localStorage.setItem('smec_ece_notifications', JSON.stringify([]));
  };

  const unreadCount = notifications.filter(n => {
    if (!user) return false;
    // Only count notifications relevant to the current user
    const isTargetSection = n.targetSections.includes(user.section);
    const isTargetGender = n.targetGender === 'All' || n.targetGender === user.gender;
    return isTargetSection && isTargetGender && !n.read;
  }).length;

  if (view === 'home') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800 font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-lg">
              <span className="text-3xl font-black">ECE</span>
            </div>
            <h1 className="text-2xl font-bold">SMEC ECE Connect</h1>
            <p className="text-slate-500 mt-1">Portal for ECE Students @ St. Martin's</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Full Name</label>
              <input name="userName" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="Enter your name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Gender</label>
                <select name="gender" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Section</label>
                <select name="section" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                  {SECTIONS.map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Roll Suffix</label>
              <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                <span className="bg-slate-200 px-3 py-3 text-slate-600 font-bold border-r">{ROLL_PREFIX}</span>
                <input name="rollSuffix" required maxLength={4} className="flex-1 p-3 bg-transparent outline-none uppercase font-mono" placeholder="04H9" />
              </div>
            </div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-95 mt-4">Continue</button>
          </form>
        </div>
      </div>
    );
  }

  if (view === 'verification') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 text-center">
           <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full mx-auto flex items-center justify-center mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 012-2h2a2 2 0 012 2v1m-4 0h4" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2">ID Card Verification</h2>
          <p className="text-slate-500 text-sm mb-8">Please upload a photo of your SMEC ID card to verify your identity.</p>
          <label className={`block w-full border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer ${isVerifying ? 'opacity-50 pointer-events-none' : 'border-slate-200 hover:border-blue-400 bg-slate-50'}`}>
            <input type="file" accept="image/*" onChange={handleIdUpload} className="hidden" disabled={isVerifying} />
            {isVerifying ? <span className="animate-pulse font-bold text-blue-600">AI Verifying...</span> : <span className="text-blue-600 font-bold">Snap ID Card</span>}
          </label>
          {verificationError && <p className="mt-4 text-red-500 text-xs font-bold">{verificationError}</p>}
          <button onClick={() => setView('home')} className="mt-6 text-slate-400 text-xs font-bold uppercase">Back</button>
        </div>
      </div>
    );
  }

  const currentSectionTimetable = timetables.find(t => t.section === user?.section);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
              {user?.section}
            </div>
            <div>
              <h1 className="font-bold text-lg">{user?.name}</h1>
              <p className="text-xs text-blue-600 font-mono font-bold tracking-wider">{user?.rollNumber}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2.5 rounded-xl transition-all relative ${showNotifications ? 'bg-blue-100 text-blue-600' : 'bg-slate-50 text-slate-400 hover:text-blue-500'}`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full animate-pulse border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-fadeInFast">
                  <div className="p-4 border-b flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-sm">Notifications</h3>
                    <button onClick={clearNotifications} className="text-[10px] font-bold text-red-500 uppercase hover:underline">Clear All</button>
                  </div>
                  <div className="max-h-96 overflow-y-auto p-2 space-y-2">
                    {notifications.filter(n => n.targetSections.includes(user!.section) && (n.targetGender === 'All' || n.targetGender === user!.gender)).length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-xs italic">No new notifications</div>
                    ) : (
                      notifications.filter(n => n.targetSections.includes(user!.section) && (n.targetGender === 'All' || n.targetGender === user!.gender)).map(n => (
                        <div key={n.id} className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 relative group">
                          <p className="text-[10px] font-bold text-blue-600 uppercase mb-1 tracking-wider">{n.title}</p>
                          <p className="text-xs font-semibold text-slate-800 leading-tight mb-2">{n.message}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-[9px] text-slate-400 font-medium">From Sec {n.fromSection} • {new Date(n.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            <button className="text-[10px] bg-white border border-blue-200 px-2 py-1 rounded text-blue-600 font-bold hover:bg-blue-600 hover:text-white transition-colors">Respond</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button onClick={() => setView('home')} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {user?.isFirstPoster && !currentSectionTimetable ? (
            <TimetableEditor section={user.section} userName={user.name} onSave={saveTimetable} />
          ) : currentSectionTimetable ? (
            <TimetableView timetable={currentSectionTimetable} />
          ) : (
            <div className="bg-white p-12 rounded-2xl text-center shadow-sm border border-slate-100">
               <div className="bg-amber-100 text-amber-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold">Waiting for Timetable</h2>
              <p className="text-slate-500">Your section schedule has not been posted yet.</p>
            </div>
          )}

          <div className="space-y-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h3 className="text-slate-800 font-bold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                All Sections Progress
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {SECTIONS.map(s => {
                  const isReady = timetables.some(t => t.section === s);
                  return (
                    <div key={s} className={`p-3 rounded-lg border text-center transition-all ${isReady ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                      <span className="block text-[10px] font-black uppercase tracking-widest">Sec {s}</span>
                      <span className="text-xs font-bold">{isReady ? 'Active' : 'Missing'}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {user && (
              <InventorySection 
                user={user} 
                onShare={handleShareResource} 
                recentShares={sharedResources} 
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            <LabRequestPanel 
              userSection={user?.section || 'A'} 
              userName={user?.name || ''} 
              allTimetables={timetables} 
              onBroadcast={handleBroadcast}
            />
            <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-lg overflow-hidden relative">
              <div className="relative z-10">
                <h4 className="font-bold text-lg mb-1">SMEC ECE Connect</h4>
                <p className="text-slate-400 text-xs">Collaboration made easy.</p>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-5">
                <span className="text-8xl font-black">SMEC</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
