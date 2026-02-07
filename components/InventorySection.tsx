
import React, { useState } from 'react';
import { User, SharedResource } from '../types';

interface Props {
  user: User;
  onShare: (resource: SharedResource) => void;
  recentShares: SharedResource[];
}

export const InventorySection: React.FC<Props> = ({ user, onShare, recentShares }) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);

  const toggleItem = (item: string) => {
    setSelectedItems(prev => 
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  const handleShare = () => {
    if (selectedItems.length === 0) return;

    const newShare: SharedResource = {
      id: Math.random().toString(36).substr(2, 9),
      ownerName: user.name,
      ownerSection: user.section,
      ownerRoll: user.rollNumber,
      ownerGender: user.gender,
      itemNames: selectedItems,
      timestamp: Date.now(),
    };

    onShare(newShare);
    setIsSuccess(true);
    setSelectedItems([]);
    setTimeout(() => setIsSuccess(false), 3000);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-800 font-bold flex items-center gap-2">
          <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          Inventory Contribution
        </h3>
        <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Help Others</span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {[
          { id: 'apron', label: 'Lab Apron', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
          { id: 'manual', label: 'Lab Manual', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5S19.832 5.477 21 6.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => toggleItem(item.label)}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all relative group ${
              selectedItems.includes(item.label)
                ? 'border-indigo-500 bg-indigo-50/50 shadow-md'
                : 'border-slate-100 bg-slate-50 hover:border-indigo-200'
            }`}
          >
            {selectedItems.includes(item.label) && (
              <div className="absolute top-2 right-2 bg-indigo-500 text-white rounded-full p-0.5 animate-bounceSmall">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            <svg className={`w-8 h-8 mb-2 ${selectedItems.includes(item.label) ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-400'} transition-colors`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={item.icon} />
            </svg>
            <span className={`text-xs font-bold ${selectedItems.includes(item.label) ? 'text-indigo-700' : 'text-slate-500'}`}>{item.label}</span>
          </button>
        ))}
      </div>

      <button
        onClick={handleShare}
        disabled={selectedItems.length === 0}
        className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95 ${
          isSuccess 
            ? 'bg-emerald-500 text-white' 
            : 'bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:shadow-none'
        }`}
      >
        {isSuccess ? (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
            Saved to Server!
          </>
        ) : (
          <>
            <span>I have this with me</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </>
        )}
      </button>

      {recentShares.length > 0 && (
        <div className="mt-8 border-t pt-6">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Live Shared by Others</p>
          <div className="space-y-3 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
            {recentShares.slice(0, 5).map(share => (
              <div key={share.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm ${share.ownerGender === 'Male' ? 'bg-blue-500' : share.ownerGender === 'Female' ? 'bg-pink-500' : 'bg-slate-500'}`}>
                    {share.ownerName[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">{share.ownerName} <span className="text-slate-400 font-normal">Sec {share.ownerSection}</span></p>
                    <div className="flex gap-1 mt-0.5">
                      {share.itemNames.map(item => (
                        <span key={item} className="text-[8px] bg-white border border-slate-200 text-slate-500 px-1 py-0.5 rounded font-medium">{item}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">Available Now</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
