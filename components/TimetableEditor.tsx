
import React, { useState, useRef } from 'react';
import { Section, Timetable, DaySchedule, ApronType } from '../types';
import { DAYS, SUBJECTS, getEmptySchedule } from '../constants';
import { scanTimetableImage } from '../services/geminiService';

interface Props {
  section: Section;
  userName: string;
  onSave: (timetable: Timetable) => void;
}

export const TimetableEditor: React.FC<Props> = ({ section, userName, onSave }) => {
  const [schedule, setSchedule] = useState<DaySchedule[]>(getEmptySchedule());
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubjectChange = (dayIdx: number, classIdx: number, value: string) => {
    const newSchedule = [...schedule];
    newSchedule[dayIdx].classes[classIdx].subject = value;
    setSchedule(newSchedule);
  };

  const toggleLabDay = (dayIdx: number) => {
    const newSchedule = [...schedule];
    newSchedule[dayIdx].isLabDay = !newSchedule[dayIdx].isLabDay;
    if (!newSchedule[dayIdx].isLabDay) {
      newSchedule[dayIdx].classes.forEach(c => {
        c.isLab = false;
        c.apronType = undefined;
        c.labManual = undefined;
      });
    }
    setSchedule(newSchedule);
  };

  const togglePeriodLab = (dayIdx: number, classIdx: number) => {
    const newSchedule = [...schedule];
    newSchedule[dayIdx].classes[classIdx].isLab = !newSchedule[dayIdx].classes[classIdx].isLab;
    setSchedule(newSchedule);
  };

  const updateLabDetails = (dayIdx: number, apron?: ApronType, manual?: string) => {
    const newSchedule = [...schedule];
    newSchedule[dayIdx].classes.forEach(c => {
      if (c.isLab) {
        if (apron) c.apronType = apron;
        if (manual !== undefined) c.labManual = manual;
      }
    });
    setSchedule(newSchedule);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setScanError(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64 = reader.result as string;
        const scannedSchedule = await scanTimetableImage(base64);
        setSchedule(scannedSchedule);
      } catch (err: any) {
        setScanError(err.message);
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg max-w-5xl mx-auto">
      <div className="mb-6 border-b pb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold text-slate-800">Setup Section {section} Timetable</h2>
            <p className="text-slate-500 text-sm mt-1">Start 09:20 • 7 Periods • Break (11:50 - 12:30)</p>
          </div>
          
          <div className="flex flex-col items-center md:items-end gap-2">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileUpload} 
              ref={fileInputRef} 
              className="hidden" 
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isScanning}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all border-2 ${isScanning ? 'bg-slate-50 text-slate-400 border-slate-100' : 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100 hover:border-blue-200 shadow-sm'}`}
            >
              {isScanning ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-blue-600" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  AI Digitizing Timetable...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Scan Printed Timetable
                </>
              )}
            </button>
            <p className="text-[10px] text-slate-400 font-medium">Auto-fill by uploading a photo</p>
          </div>
        </div>

        {scanError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-xs font-bold text-center animate-shake">
            {scanError}
          </div>
        )}
      </div>

      <div className="space-y-6">
        {schedule.map((dayData, dIdx) => (
          <div key={dayData.day} className={`p-4 rounded-xl border transition-all ${dayData.isLabDay ? 'bg-blue-50/30 border-blue-200' : 'bg-slate-50 border-slate-100'}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white border flex items-center justify-center text-xs shadow-sm font-black">{dayData.day[0]}</span>
                {dayData.day}
              </h3>
              
              <label className="flex items-center gap-2 cursor-pointer group">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-blue-500 transition-colors">Has Lab?</span>
                <input 
                  type="checkbox" 
                  checked={dayData.isLabDay || false} 
                  onChange={() => toggleLabDay(dIdx)}
                  className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </label>
            </div>

            {dayData.isLabDay && (
              <div className="mb-6 p-4 bg-white rounded-xl border border-blue-100 shadow-sm animate-fadeIn">
                <p className="text-[10px] font-bold text-blue-600 uppercase mb-3 tracking-widest">Lab Day Configuration</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Apron Color</label>
                    <div className="flex gap-2">
                      {['White', 'Blue'].map((type) => (
                        <button
                          key={type}
                          onClick={() => updateLabDetails(dIdx, type as ApronType)}
                          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold border transition-all ${dayData.classes.find(c => c.isLab)?.apronType === type ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-blue-300'}`}
                        >
                          {type} Apron
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Lab Name / Manual</label>
                    <input
                      type="text"
                      placeholder="e.g. DSP Manual, MPMC Experiment"
                      onChange={(e) => updateLabDetails(dIdx, undefined, e.target.value)}
                      value={dayData.classes.find(c => c.isLab)?.labManual || ''}
                      className="w-full p-2 border rounded-lg text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none border-slate-200"
                    />
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex flex-wrap gap-3">
              <div className="grid grid-cols-3 gap-3 flex-1">
                {dayData.classes.slice(0, 3).map((cls, cIdx) => (
                  <div key={cIdx} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">P{cIdx + 1}</label>
                      {dayData.isLabDay && (
                        <input 
                          type="checkbox" 
                          checked={cls.isLab} 
                          onChange={() => togglePeriodLab(dIdx, cIdx)}
                          className="w-3.5 h-3.5 rounded-full text-blue-500"
                          title="Mark as Lab Period"
                        />
                      )}
                    </div>
                    <input
                      type="text"
                      list="subjects"
                      value={cls.subject}
                      onChange={(e) => handleSubjectChange(dIdx, cIdx, e.target.value)}
                      placeholder="Subject"
                      className={`w-full p-2 border rounded-lg text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all ${cls.isLab ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-slate-200'}`}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-end pb-3 text-[10px] font-bold text-slate-300 uppercase px-1">Break</div>

              <div className="grid grid-cols-4 gap-3 flex-[1.3]">
                {dayData.classes.slice(3, 7).map((cls, cIdx) => {
                  const actualIdx = cIdx + 3;
                  return (
                    <div key={actualIdx} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">P{actualIdx + 1}</label>
                        {dayData.isLabDay && (
                          <input 
                            type="checkbox" 
                            checked={cls.isLab} 
                            onChange={() => togglePeriodLab(dIdx, actualIdx)}
                            className="w-3.5 h-3.5 rounded-full text-blue-500"
                            title="Mark as Lab Period"
                          />
                        )}
                      </div>
                      <input
                        type="text"
                        list="subjects"
                        value={cls.subject}
                        onChange={(e) => handleSubjectChange(dIdx, actualIdx, e.target.value)}
                        placeholder="Subject"
                        className={`w-full p-2 border rounded-lg text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all ${cls.isLab ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-slate-200'}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      <datalist id="subjects">
        {SUBJECTS.map(s => <option key={s} value={s} />)}
      </datalist>

      <button
        onClick={() => onSave({ section, postedBy: userName, schedule })}
        className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 group active:scale-[0.98]"
      >
        <span>Publish Section {section} Timetable</span>
        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>
    </div>
  );
};
