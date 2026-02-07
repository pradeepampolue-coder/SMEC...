
import React from 'react';
import { Timetable } from '../types';

interface Props {
  timetable: Timetable;
}

export const TimetableView: React.FC<Props> = ({ timetable }) => {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="bg-blue-600 px-6 py-4 flex justify-between items-center">
        <h2 className="text-white font-bold text-lg">Section {timetable.section} Schedule</h2>
        <span className="text-blue-100 text-xs italic">Posted by {timetable.postedBy}</span>
      </div>
      
      <div className="p-4 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50">
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b w-24">Day</th>
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b text-center">P1</th>
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b text-center">P2</th>
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b text-center">P3</th>
              <th className="p-2 bg-slate-100 text-slate-400 font-bold text-[10px] uppercase border-b text-center align-middle">Break</th>
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b text-center">P4</th>
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b text-center">P5</th>
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b text-center">P6</th>
              <th className="p-2 text-slate-500 font-bold text-xs uppercase border-b text-center">P7</th>
            </tr>
          </thead>
          <tbody>
            {timetable.schedule.map((day) => (
              <tr key={day.day} className={day.day === today ? "bg-blue-50/50" : ""}>
                <td className="p-2 font-bold text-slate-700 border-b border-r text-sm">
                  {day.day}
                  {day.isLabDay && <div className="text-[9px] text-blue-600 font-black uppercase mt-0.5">Lab Day</div>}
                </td>
                {/* Morning: First 3 Classes */}
                {day.classes.slice(0, 3).map((cls, idx) => (
                  <td key={idx} className={`p-2 border-b text-center align-top ${cls.isLab ? 'bg-amber-50/30' : ''}`}>
                    <div className="text-[11px] font-bold text-slate-800 line-clamp-2">
                      {cls.subject || <span className="text-slate-300 font-normal italic">-</span>}
                    </div>
                    {cls.isLab && (
                      <div className="flex flex-col items-center gap-1 mt-1">
                        <span className="px-1.5 py-0.5 text-[8px] bg-amber-100 text-amber-700 rounded-sm font-bold uppercase">LAB</span>
                        {cls.apronType && (
                          <span className={`px-1.5 py-0.5 text-[8px] rounded-sm font-bold uppercase border ${cls.apronType === 'White' ? 'bg-white text-slate-600 border-slate-200' : 'bg-blue-600 text-white border-blue-700'}`}>
                            {cls.apronType}
                          </span>
                        )}
                        {cls.labManual && <span className="text-[8px] text-slate-500 font-medium italic line-clamp-1">"{cls.labManual}"</span>}
                      </div>
                    )}
                  </td>
                ))}
                
                {/* 40 Min Break Column */}
                <td className="p-2 border-b bg-slate-50/50 text-center text-[10px] text-slate-400 font-medium align-middle">
                  11:50 - 12:30
                </td>

                {/* Afternoon: Next 4 Classes */}
                {day.classes.slice(3, 7).map((cls, idx) => (
                  <td key={idx + 3} className={`p-2 border-b text-center align-top ${cls.isLab ? 'bg-amber-50/30' : ''}`}>
                    <div className="text-[11px] font-bold text-slate-800 line-clamp-2">
                      {cls.subject || <span className="text-slate-300 font-normal italic">-</span>}
                    </div>
                    {cls.isLab && (
                      <div className="flex flex-col items-center gap-1 mt-1">
                        <span className="px-1.5 py-0.5 text-[8px] bg-amber-100 text-amber-700 rounded-sm font-bold uppercase">LAB</span>
                        {cls.apronType && (
                          <span className={`px-1.5 py-0.5 text-[8px] rounded-sm font-bold uppercase border ${cls.apronType === 'White' ? 'bg-white text-slate-600 border-slate-200' : 'bg-blue-600 text-white border-blue-700'}`}>
                            {cls.apronType}
                          </span>
                        )}
                        {cls.labManual && <span className="text-[8px] text-slate-500 font-medium italic line-clamp-1">"{cls.labManual}"</span>}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-slate-50 px-6 py-3 border-t grid grid-cols-2 gap-4">
        <p className="text-[10px] text-slate-500 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          Labs are highlighted with apron colors and manual names.
        </p>
        <p className="text-[10px] text-slate-400 text-right">
          Last updated for Semester 2025-26
        </p>
      </div>
    </div>
  );
};
