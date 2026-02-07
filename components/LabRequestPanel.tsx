
import React, { useState } from 'react';
import { Section, LabRequest, Timetable, Gender, AppNotification } from '../types';
import { matchLabRequest } from '../services/geminiService';

interface Props {
  userSection: Section;
  userName: string;
  allTimetables: Timetable[];
  onBroadcast: (notification: AppNotification) => void;
}

export const LabRequestPanel: React.FC<Props> = ({ userSection, userName, allTimetables, onBroadcast }) => {
  const [requirement, setRequirement] = useState('');
  const [targetGender, setTargetGender] = useState<Gender | 'All'>('All');
  const [isLoading, setIsLoading] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [result, setResult] = useState<{ recommendation: string; eligibleSections: string[]; reasoning: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requirement) return;

    setIsLoading(true);
    setResult(null);

    const newRequest: LabRequest = {
      id: Math.random().toString(36).substr(2, 9),
      requesterName: userName,
      requesterSection: userSection,
      requirement,
      targetGender,
      targetSections: [], // Filled by AI
      timestamp: Date.now(),
    };

    const aiMatch = await matchLabRequest(newRequest, allTimetables);
    setResult(aiMatch);
    setIsLoading(false);
  };

  const handleSendBroadcast = () => {
    if (!result) return;
    setIsBroadcasting(true);

    const notification: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'request',
      title: 'Resource Needed',
      message: `${userName} from Sec ${userSection} needs: ${requirement}`,
      fromName: userName,
      fromSection: userSection,
      targetGender: targetGender,
      targetSections: result.eligibleSections as Section[],
      timestamp: Date.now(),
      read: false
    };

    onBroadcast(notification);
    
    // Visual feedback
    setTimeout(() => {
      setIsBroadcasting(false);
      setResult(null);
      setRequirement('');
    }, 1500);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-full border border-blue-100 transition-all hover:shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-800">Lab Resource Request</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">What do you need?</label>
          <input
            type="text"
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="e.g. Lab Apron, Breadboard..."
            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-slate-800 font-medium placeholder:text-slate-400"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">Request From (Gender)</label>
          <div className="grid grid-cols-3 gap-2">
            {(['All', 'Male', 'Female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setTargetGender(g)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border-2 transition-all ${
                  targetGender === g 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                  : 'bg-white border-slate-100 text-slate-400 hover:border-blue-200 hover:text-blue-500'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || isBroadcasting}
          className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              AI Scanning Availability...
            </>
          ) : (
            <>
              <span>Check Availability</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="mt-8 animate-fadeIn">
          <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl">
            <h3 className="text-emerald-800 font-bold flex items-center gap-2 mb-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              AI Recommendation
            </h3>
            <p className="text-emerald-900 font-bold text-base mb-3 leading-relaxed">{result.recommendation}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {result.eligibleSections.map(s => (
                <span key={s} className="px-3 py-1.5 bg-emerald-200 text-emerald-800 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm">
                  SECTION {s} ACTIVE
                </span>
              ))}
            </div>
            <div className="p-3 bg-white/50 rounded-xl border border-emerald-100/50">
              <p className="text-emerald-700 text-xs font-medium leading-relaxed italic">
                {result.reasoning}
              </p>
            </div>
          </div>
          
          <button 
            onClick={handleSendBroadcast}
            disabled={isBroadcasting}
            className={`w-full mt-4 py-4 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2 ${isBroadcasting ? 'bg-emerald-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
          >
            {isBroadcasting ? (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Sent to all {targetGender === 'All' ? 'members' : targetGender + 's'}!
              </>
            ) : (
              <>
                <span>Broadcast to Recommended Sections</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
