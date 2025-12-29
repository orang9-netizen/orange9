
import React, { useState, useEffect, useMemo } from 'react';
import { 
  CalendarIcon, 
  ChevronLeftIcon, 
  ChevronRightIcon,
  BoltIcon,
  BeakerIcon,
  FireIcon,
  EllipsisVerticalIcon,
  FunnelIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { FoodLogEntry, WaterLog, WorkoutEntry } from '../types';

type JournalEntry = 
  | { type: 'food'; data: FoodLogEntry }
  | { type: 'water'; data: WaterLog }
  | { type: 'workout'; data: WorkoutEntry };

const PulseJournal: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'food' | 'water' | 'workout'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const foodLogs: FoodLogEntry[] = JSON.parse(localStorage.getItem('nutripulse_logs') || '[]');
    const waterLogs: WaterLog[] = JSON.parse(localStorage.getItem('nutripulse_water') || '[]');
    const workoutLogs: WorkoutEntry[] = JSON.parse(localStorage.getItem('nutripulse_workouts') || '[]');

    const combined: JournalEntry[] = [
      ...foodLogs.map(l => ({ type: 'food' as const, data: l })),
      ...waterLogs.map(l => ({ type: 'water' as const, data: l })),
      ...workoutLogs.map(l => ({ type: 'workout' as const, data: l }))
    ];

    // Sort by timestamp descending
    setEntries(combined.sort((a, b) => {
      const tsA = a.type === 'food' ? a.data.timestamp : a.type === 'water' ? a.data.timestamp : a.data.timestamp;
      const tsB = b.type === 'food' ? b.data.timestamp : b.type === 'water' ? b.data.timestamp : b.data.timestamp;
      return tsB - tsA;
    }));
  }, []);

  const filteredEntries = useMemo(() => {
    return entries.filter(e => {
      const matchesFilter = filter === 'all' || e.type === filter;
      const matchesSearch = searchQuery === '' || (
        e.type === 'food' && e.data.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.type === 'workout' && e.data.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      return matchesFilter && matchesSearch;
    });
  }, [entries, filter, searchQuery]);

  // Group by date
  const groupedEntries = useMemo(() => {
    const groups: Record<string, JournalEntry[]> = {};
    filteredEntries.forEach(entry => {
      const ts = entry.type === 'food' ? entry.data.timestamp : entry.type === 'water' ? entry.data.timestamp : entry.data.timestamp;
      const date = new Date(ts).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      if (!groups[date]) groups[date] = [];
      groups[date].push(entry);
    });
    return groups;
  }, [filteredEntries]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Pulse Journal</h2>
          <p className="text-slate-500">Chronological history of your biological ecosystem.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search history..."
              className="bg-white border border-slate-100 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-100 transition-all outline-none w-full md:w-48"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex bg-white p-1 rounded-xl border border-slate-100">
            {['all', 'food', 'water', 'workout'].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${filter === f ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="space-y-12 pb-20">
        {/* Fix: Explicitly cast Object.entries result to ensure type safety for 'items' */}
        {Object.keys(groupedEntries).length > 0 ? (Object.entries(groupedEntries) as [string, JournalEntry[]][]).map(([date, items]) => (
          <div key={date} className="relative">
            <div className="sticky top-0 z-20 py-4 bg-slate-50/80 backdrop-blur-md mb-8">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                    <CalendarIcon className="w-5 h-5 text-slate-400" />
                 </div>
                 <h3 className="text-lg font-black text-slate-900">{date}</h3>
                 <div className="h-px flex-1 bg-slate-200 ml-2"></div>
                 <DailySummary items={items} />
               </div>
            </div>

            <div className="space-y-6 ml-5 md:ml-12 border-l-2 border-slate-200/50 pl-8 md:pl-16 relative">
              {items.map((item, idx) => (
                <TimelineEntry key={idx} entry={item} isLast={idx === items.length - 1} />
              ))}
            </div>
          </div>
        )) : (
          <div className="py-24 text-center">
             <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <MagnifyingGlassIcon className="w-10 h-10 text-slate-300" />
             </div>
             <p className="text-slate-400 font-bold uppercase tracking-widest">No entries found for this query.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Fix: Explicitly typed as React.FC to ensure children and key are handled correctly by the JSX compiler
const DailySummary: React.FC<{ items: JournalEntry[] }> = ({ items }) => {
  const caloriesIn = items.filter(i => i.type === 'food').reduce((sum, i) => sum + (i as any).data.calories, 0);
  const caloriesOut = items.filter(i => i.type === 'workout').reduce((sum, i) => sum + (i as any).data.caloriesBurned, 0);
  const net = caloriesIn - caloriesOut;

  return (
    <div className="hidden md:flex gap-6 items-center">
       <div className="text-right">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Metabolic Net</p>
          <div className="flex items-center gap-2">
             <span className={`text-sm font-black ${net > 0 ? 'text-slate-900' : 'text-emerald-600'}`}>
                {net > 0 ? '+' : ''}{net} kcal
             </span>
             <div className={`w-1.5 h-1.5 rounded-full ${net > 0 ? 'bg-orange-500' : 'bg-emerald-500'}`}></div>
          </div>
       </div>
    </div>
  );
};

// Fix: Explicitly typed as React.FC to ensure key prop is handled correctly by the JSX compiler
const TimelineEntry: React.FC<{ entry: JournalEntry, isLast: boolean }> = ({ entry, isLast }) => {
  const time = new Date(entry.data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="relative animate-in slide-in-from-left-4 duration-300">
      {/* Node Icon */}
      <div className={`absolute -left-[41px] md:-left-[73px] top-4 w-6 h-6 md:w-8 md:h-8 rounded-full border-4 border-slate-50 flex items-center justify-center shadow-md z-10 
        ${entry.type === 'food' ? 'bg-orange-500' : entry.type === 'workout' ? 'bg-blue-600' : 'bg-cyan-500'}`}>
        {entry.type === 'food' && <FireIcon className="w-3 h-3 md:w-4 md:h-4 text-white" />}
        {entry.type === 'workout' && <BoltIcon className="w-3 h-3 md:w-4 md:h-4 text-white" />}
        {entry.type === 'water' && <BeakerIcon className="w-3 h-3 md:w-4 md:h-4 text-white" />}
      </div>

      <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col md:flex-row gap-4 md:gap-8 items-start">
        <div className="md:w-20 shrink-0">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{time}</span>
        </div>

        <div className="flex-1 space-y-2">
           <div className="flex justify-between items-start">
              <div>
                 <h4 className="text-base font-black text-slate-900">
                    {entry.type === 'food' ? (entry.data as any).name : 
                     entry.type === 'workout' ? (entry.data as any).name : 
                     `${(entry.data as any).amount}ml Hydration`}
                 </h4>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {entry.type === 'food' ? `Nutrient Inbound • ${(entry.data as any).serving}` : 
                     entry.type === 'workout' ? `Biological Exertion • ${(entry.data as any).type}` : 
                     'Aqueous Replenishment'}
                 </p>
              </div>
              <div className="text-right shrink-0">
                 <p className={`text-lg font-black ${entry.type === 'workout' ? 'text-blue-600' : 'text-slate-900'}`}>
                    {entry.type === 'food' ? `+${(entry.data as any).calories}` : 
                     entry.type === 'workout' ? `-${(entry.data as any).caloriesBurned}` : 
                     `+${(entry.data as any).amount}`}
                 </p>
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                    {entry.type === 'water' ? 'Milliliters' : 'KCAL'}
                 </p>
              </div>
           </div>

           {entry.type === 'food' && (
             <div className="flex gap-4 pt-2">
                <MacroPill label="P" val={(entry.data as any).protein} />
                <MacroPill label="C" val={(entry.data as any).carbs} />
                <MacroPill label="F" val={(entry.data as any).fat} />
             </div>
           )}

           {entry.type === 'workout' && (
             <div className="flex gap-4 pt-2">
                <div className="flex items-center gap-1.5 text-blue-600">
                   <BoltIcon className="w-3.5 h-3.5" />
                   <span className="text-[10px] font-black uppercase tracking-widest">{(entry.data as any).duration} min</span>
                </div>
                {(entry.data as any).distance && (
                  <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                     • {(entry.data as any).distance} km
                  </div>
                )}
             </div>
           )}
        </div>

        <button className="opacity-0 group-hover:opacity-100 p-2 hover:bg-slate-50 rounded-xl transition-all">
           <EllipsisVerticalIcon className="w-5 h-5 text-slate-300" />
        </button>
      </div>
    </div>
  );
};

// Fix: Explicitly typed as React.FC to ensure usage in JSX is correctly handled
const MacroPill: React.FC<{ label: string, val: number }> = ({ label, val }) => (
  <div className="flex items-center gap-1.5">
    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    <span className="text-[10px] font-black text-slate-800">{val}g</span>
  </div>
);

export default PulseJournal;
