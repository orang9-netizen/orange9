
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  SparklesIcon, 
  MoonIcon, 
  // Fixed: WindIcon removed as it is non-existent and unused
  ScaleIcon, 
  ClockIcon, 
  XMarkIcon,
  SpeakerWaveIcon,
  BoltIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  Battery50Icon,
  StarIcon as StarIconSolid
} from '@heroicons/react/24/outline';
import { generateMeditationScript, getSleepOptimizationAdvice, getFocusProtocol, getMobilityRoutine } from '../geminiService';
import { MindLog } from '../types';

const MindLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'meditate' | 'sleep' | 'breathe' | 'focus' | 'move'>('meditate');
  const [logs, setLogs] = useState<MindLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);
  
  // Sleep Input State
  const [sleepHours, setSleepHours] = useState<string>('8');
  const [sleepQuality, setSleepQuality] = useState<number>(80);

  // Breathe State
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathePhase, setBreathePhase] = useState<'In' | 'Hold' | 'Out' | 'Pause'>('In');
  const [breatheTimer, setBreatheTimer] = useState(4);

  useEffect(() => {
    const saved = localStorage.getItem('nutripulse_mind_logs');
    if (saved) setLogs(JSON.parse(saved));
  }, []);

  const saveLog = (type: MindLog['type'], duration: number, notes?: string) => {
    const log: MindLog = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      duration,
      timestamp: Date.now(),
      notes
    };
    const updated = [log, ...logs];
    setLogs(updated);
    localStorage.setItem('nutripulse_mind_logs', JSON.stringify(updated));
  };

  const handleMeditation = async () => {
    setIsLoading(true);
    try {
      const res = await generateMeditationScript('anxious', 10, 'moderate');
      setAiResult(res);
      setShowResultModal(true);
      saveLog('meditation', 10);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const handleLogSleep = () => {
    const durationMinutes = parseFloat(sleepHours) * 60;
    saveLog('sleep', durationMinutes, `Quality: ${sleepQuality}%`);
    alert("Sleep data logged to your biological hub.");
  };

  const handleSleepAnalysis = async () => {
    setIsLoading(true);
    try {
      // Use actual logged data for analysis if possible
      const lastSleep = logs.find(l => l.type === 'sleep');
      const hours = lastSleep ? lastSleep.duration / 60 : parseFloat(sleepHours);
      const quality = lastSleep && lastSleep.notes ? parseInt(lastSleep.notes.match(/\d+/)?.[0] || '80') : sleepQuality;
      
      const res = await getSleepOptimizationAdvice(hours, quality, 'medium');
      setAiResult(res);
      setShowResultModal(true);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const handleFocus = async () => {
    setIsLoading(true);
    try {
      const res = await getFocusProtocol('Deep Work on Coding', 25);
      setAiResult(res);
      setShowResultModal(true);
      saveLog('focus', 25);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const handleMobility = async () => {
    setIsLoading(true);
    try {
      const res = await getMobilityRoutine('Weightlifting');
      setAiResult(res);
      setShowResultModal(true);
      saveLog('mobility', 5);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  // Breathing Loop
  useEffect(() => {
    let interval: any;
    if (isBreathing) {
      interval = setInterval(() => {
        setBreatheTimer(prev => {
          if (prev <= 1) {
            if (breathePhase === 'In') { setBreathePhase('Hold'); return 4; }
            if (breathePhase === 'Hold') { setBreathePhase('Out'); return 4; }
            if (breathePhase === 'Out') { setBreathePhase('Pause'); return 4; }
            setBreathePhase('In'); return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isBreathing, breathePhase]);

  // Derive stats from logs
  const sleepStats = useMemo(() => {
    const sleepLogs = logs.filter(l => l.type === 'sleep');
    if (sleepLogs.length === 0) return { avgHours: 0, avgQuality: 0 };
    
    const totalMinutes = sleepLogs.reduce((acc, curr) => acc + curr.duration, 0);
    const totalQuality = sleepLogs.reduce((acc, curr) => {
      const q = curr.notes ? parseInt(curr.notes.match(/\d+/)?.[0] || '0') : 0;
      return acc + q;
    }, 0);

    // FIXED: Convert to number explicitly after using toFixed()
    return {
      avgHours: Number((totalMinutes / sleepLogs.length / 60).toFixed(1)),
      avgQuality: Math.round(totalQuality / sleepLogs.length)
    };
  }, [logs]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Mind Lab</h2>
          <p className="text-slate-500 mt-1">Neurological optimization and recovery protocols.</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 overflow-x-auto no-scrollbar">
           <TabBtn active={activeTab === 'meditate'} onClick={() => setActiveTab('meditate')}>Meditation</TabBtn>
           <TabBtn active={activeTab === 'sleep'} onClick={() => setActiveTab('sleep')}>Sleep</TabBtn>
           <TabBtn active={activeTab === 'breathe'} onClick={() => setActiveTab('breathe')}>Breathe</TabBtn>
           <TabBtn active={activeTab === 'focus'} onClick={() => setActiveTab('focus')}>Focus</TabBtn>
           <TabBtn active={activeTab === 'move'} onClick={() => setActiveTab('move')}>Mobility</TabBtn>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
           {activeTab === 'meditate' && (
             <div className="bg-white rounded-[40px] p-8 md:p-12 border border-slate-100 shadow-sm flex flex-col items-center text-center space-y-8">
                <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                   <SparklesIcon className="w-12 h-12 animate-pulse" />
                </div>
                <div className="space-y-2">
                   <h3 className="text-2xl font-black text-slate-900">Neural Relaxation</h3>
                   <p className="text-slate-500 max-w-sm">Personalized guided sessions tailored to your metabolic state.</p>
                </div>
                <button 
                  onClick={handleMeditation}
                  disabled={isLoading}
                  className="bg-indigo-600 text-white px-10 py-4 rounded-3xl font-black shadow-xl shadow-indigo-100 hover:scale-105 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'Synthesizing...' : 'Start Guided Session'}
                </button>
             </div>
           )}

           {activeTab === 'sleep' && (
             <div className="bg-white rounded-[40px] p-8 md:p-12 border border-slate-100 shadow-sm space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center text-white">
                      <MoonIcon className="w-8 h-8" />
                   </div>
                   <div>
                      <h3 className="text-xl font-black text-slate-900">Sleep Architecture</h3>
                      <p className="text-sm text-slate-500">Circadian rhythm and recovery analysis.</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between">
                         <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Duration (Hours)</label>
                         <span className="text-sm font-black text-slate-900">{sleepHours}h</span>
                      </div>
                      <input 
                        type="range" min="0" max="15" step="0.5" 
                        value={sleepHours} 
                        onChange={(e) => setSleepHours(e.target.value)}
                        className="w-full accent-slate-900" 
                      />
                    </div>
                    
                    <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between">
                         <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Quality (%)</label>
                         <span className="text-sm font-black text-slate-900">{sleepQuality}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="100" step="5" 
                        value={sleepQuality} 
                        onChange={(e) => setSleepQuality(parseInt(e.target.value))}
                        className="w-full accent-slate-900" 
                      />
                    </div>

                    <button 
                      onClick={handleLogSleep}
                      className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg"
                    >
                      Log Last Night's Sleep
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4">
                       <div className="bg-slate-50 p-6 rounded-3xl flex justify-between items-center">
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Weekly Avg Quality</p>
                            <p className="text-2xl font-black">{sleepStats.avgQuality || '--'}%</p>
                          </div>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${sleepStats.avgQuality > 80 ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                             <CheckCircleIcon className="w-6 h-6" />
                          </div>
                       </div>
                       <div className="bg-slate-50 p-6 rounded-3xl flex justify-between items-center">
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Restoration Score</p>
                            {/* FIXED: Comparing number with number after cast */}
                            <p className="text-2xl font-black text-emerald-600">{Number(sleepStats.avgHours) > 7 ? 'Optimal' : 'Needs Focus'}</p>
                          </div>
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                             <ScaleIcon className="w-6 h-6" />
                          </div>
                       </div>
                    </div>
                    
                    <button 
                      onClick={handleSleepAnalysis}
                      disabled={isLoading}
                      className="w-full border-2 border-slate-900 text-slate-900 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                      <SparklesIcon className="w-5 h-5" />
                      {isLoading ? 'Analyzing...' : 'Run AI Sleep Diagnostic'}
                    </button>
                  </div>
                </div>
             </div>
           )}

           {activeTab === 'breathe' && (
             <div className="bg-white rounded-[40px] p-8 md:p-12 border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-12 min-h-[400px]">
                <div className="relative flex items-center justify-center">
                   <div className={`w-64 h-64 rounded-full border-8 border-cyan-100 transition-all duration-1000 ${isBreathing && (breathePhase === 'In' ? 'scale-125 bg-cyan-50' : breathePhase === 'Out' ? 'scale-100' : 'bg-cyan-100/30')}`}></div>
                   <div className="absolute flex flex-col items-center">
                      <span className="text-4xl font-black text-cyan-600">{isBreathing ? breathePhase : 'Ready'}</span>
                      {isBreathing && <span className="text-lg font-bold text-slate-400">{breatheTimer}s</span>}
                   </div>
                </div>
                <button 
                  onClick={() => setIsBreathing(!isBreathing)}
                  className={`px-12 py-4 rounded-3xl font-black transition-all ${isBreathing ? 'bg-slate-100 text-slate-600' : 'bg-cyan-600 text-white shadow-xl shadow-cyan-100'}`}
                >
                  {isBreathing ? 'End Session' : 'Begin Aqueous Breathing'}
                </button>
             </div>
           )}

           {activeTab === 'focus' && (
             <div className="bg-white rounded-[40px] p-8 md:p-12 border border-slate-100 shadow-sm space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white">
                      <Battery50Icon className="w-8 h-8" />
                   </div>
                   <div>
                      <h3 className="text-xl font-black text-slate-900">Focus Synthesis</h3>
                      <p className="text-sm text-slate-500">Cognitive deep work management.</p>
                   </div>
                </div>
                <div className="space-y-4">
                   <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Current Objective</label>
                   <input type="text" placeholder="What are we focusing on?" className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold" />
                </div>
                <button 
                  onClick={handleFocus}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all"
                >
                  Generate Focus Protocol
                </button>
             </div>
           )}

           {activeTab === 'move' && (
             <div className="bg-white rounded-[40px] p-8 md:p-12 border border-slate-100 shadow-sm flex flex-col items-center text-center space-y-8">
                <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center text-rose-600">
                   <BoltIcon className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                   <h3 className="text-2xl font-black text-slate-900">Mobility Snacks</h3>
                   <p className="text-slate-500 max-w-sm">Prevent biological stagnation with 5-minute active recovery flows.</p>
                </div>
                <button 
                  onClick={handleMobility}
                  className="bg-rose-600 text-white px-10 py-4 rounded-3xl font-black shadow-xl shadow-rose-100 hover:scale-105 transition-all"
                >
                  Start Recovery Flow
                </button>
             </div>
           )}
        </div>

        {/* Sidebar History */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <CheckCircleIcon className="w-4 h-4 text-blue-600" /> Recent Optimizations
              </h4>
              <div className="space-y-4">
                 {logs.length > 0 ? logs.slice(0, 5).map(log => (
                   <div key={log.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl group hover:bg-slate-100 transition-colors">
                      <div>
                         <p className="text-xs font-black text-slate-900 capitalize">{log.type}</p>
                         <p className="text-[10px] font-bold text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</p>
                      </div>
                      <div className="text-right">
                         <span className="text-[10px] font-black text-blue-600 block">{log.type === 'sleep' ? `${(log.duration / 60).toFixed(1)}h` : `${log.duration}m`}</span>
                         {log.notes && <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{log.notes}</span>}
                      </div>
                   </div>
                 )) : (
                   <p className="text-xs text-slate-300 italic">No nodes logged yet.</p>
                 )}
              </div>
           </div>

           <div className="bg-slate-900 rounded-[32px] p-8 text-white space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/20 blur-xl"></div>
              <ShieldCheckIcon className="w-6 h-6 text-blue-400" />
              <h4 className="font-bold">Mental Performance</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                {/* FIXED: Explicitly cast to number for comparison */}
                {Number(sleepStats.avgHours) > 0 
                  ? `Logged sleep average is ${sleepStats.avgHours}h. Bio-algorithms recommend aimining for 7.5h for peak cognitive load handling.`
                  : "Start logging your sleep nodes to activate neural performance tracking and metabolic recovery analysis."}
              </p>
           </div>
        </div>
      </div>

      {/* AI Result Modal */}
      {showResultModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
                      <SparklesIcon className="w-6 h-6 text-white" />
                   </div>
                   <h3 className="text-2xl font-black text-slate-900">Neural Protocol</h3>
                </div>
                <button onClick={() => setShowResultModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-all"><XMarkIcon className="w-6 h-6 text-slate-400" /></button>
              </div>
              <div className="p-8 overflow-y-auto custom-scrollbar flex-1 whitespace-pre-wrap text-slate-600 leading-relaxed font-medium">
                 {aiResult}
              </div>
              <div className="p-8 border-t border-slate-50 shrink-0">
                 <button 
                  onClick={() => setShowResultModal(false)}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest"
                 >
                   Log & Complete Node
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// Fix: Explicitly typed as React.FC to ensure children prop is correctly handled by the JSX compiler
const TabBtn: React.FC<{ children: React.ReactNode, active: boolean, onClick: () => void }> = ({ children, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`px-6 py-2.5 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${active ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
  >
    {children}
  </button>
);

export default MindLab;
