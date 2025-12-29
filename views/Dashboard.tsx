
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FoodLogEntry, WaterLog, UserProfile, HealthSyncData, MindLog } from '../types';
import { 
  BoltIcon, 
  SparklesIcon, 
  FireIcon, 
  BeakerIcon, 
  CloudIcon,
  AcademicCapIcon,
  CalendarDaysIcon,
  SpeakerWaveIcon,
  ArrowRightIcon
} from '@heroicons/react/24/solid';
import { getAIPrediction } from '../geminiService';

const Dashboard: React.FC = () => {
  const [logs, setLogs] = useState<FoodLogEntry[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [mindLogs, setMindLogs] = useState<MindLog[]>([]);
  const [healthData, setHealthData] = useState<HealthSyncData>({ steps: 6420, heartRate: 72, sleepHours: 7.2, sleepQuality: 88, lastSynced: Date.now() });
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Alex Thompson', weight: 75, height: 180, age: 28, goal: 'lose', activityLevel: 'moderate', waterGoal: 3000, proteinGoal: 150, carbsGoal: 250, fatGoal: 80, calorieGoal: 2500, isPlatinum: false,
    xp: 450, level: 2, streak: 3, badges: []
  });
  const [aiInsight, setAiInsight] = useState<{text: string, sources: any[]}>({ text: "Analyzing your vitality...", sources: [] });

  useEffect(() => {
    const savedLogs = localStorage.getItem('nutripulse_logs');
    const savedWater = localStorage.getItem('nutripulse_water');
    const savedProfile = localStorage.getItem('nutripulse_profile');
    const savedMind = localStorage.getItem('nutripulse_mind_logs');
    
    let currentProfile = profile;
    if (savedProfile) {
      currentProfile = JSON.parse(savedProfile);
      setProfile(currentProfile);
    }
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedWater) setWaterLogs(JSON.parse(savedWater));
    if (savedMind) setMindLogs(JSON.parse(savedMind));

    getAIPrediction(logs.slice(-5), currentProfile, healthData).then(setAiInsight);
  }, []);

  const todayLogs = logs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString());
  const totals = todayLogs.reduce((acc, curr) => ({
    calories: acc.calories + curr.calories,
    protein: acc.protein + curr.protein,
    carbs: acc.carbs + curr.carbs,
    fat: acc.fat + curr.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const waterTotal = waterLogs.filter(w => new Date(w.timestamp).toDateString() === new Date().toDateString()).reduce((a, b) => a + b.amount, 0);
  const mindCount = mindLogs.filter(m => new Date(m.timestamp).toDateString() === new Date().toDateString()).length;

  const bioPulseScore = Math.round(85);

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-10">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Pulse Core</h2>
            <div className="flex items-center gap-1 ml-2 bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
              <FireIcon className="w-3 h-3" /> {profile.streak} Day Streak
            </div>
          </div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Ecosystem Node Activated</div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!profile.isPlatinum && (
            <Link to="/pricing" className="bg-slate-900 text-white px-4 py-2 rounded-full text-xs md:text-sm font-semibold flex items-center space-x-2 shadow-lg shadow-slate-200 transition-transform hover:scale-105">
              <SparklesIcon className="w-4 h-4 text-blue-400" />
              <span>Go Premium (Ad-Free)</span>
            </Link>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white rounded-[32px] p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col items-center justify-center relative overflow-hidden group">
          <h3 className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-4">BioPulse Score</h3>
          <div className="relative flex items-center justify-center">
             <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-[10px] border-slate-50 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border-[10px] border-blue-600 transition-all duration-1000" style={{ clipPath: `polygon(0 0, 100% 0, 100% 100%, 0% 100%)` }}></div>
                <div className="flex flex-col items-center">
                   <span className="text-3xl md:text-4xl font-black text-slate-900">{bioPulseScore}</span>
                   <span className="text-[9px] font-bold text-slate-400 uppercase">Optimal</span>
                </div>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 rounded-[32px] p-6 md:p-8 text-white relative overflow-hidden">
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex justify-between items-start">
               <div>
                  <h4 className="text-blue-400 font-black uppercase tracking-widest text-[9px] mb-1">Fuel Remaining</h4>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-4xl md:text-5xl font-black">{Math.max(0, profile.calorieGoal - totals.calories)}</span>
                    <span className="text-slate-400 font-bold text-sm">kcal</span>
                  </div>
               </div>
               <FireIcon className="w-10 h-10 text-orange-400" />
            </div>
            <div className="mt-6 md:mt-8 grid grid-cols-3 gap-4 md:gap-6">
              <MacroMini label="Protein" val={totals.protein} target={profile.proteinGoal} />
              <MacroMini label="Carbs" val={totals.carbs} target={profile.carbsGoal} />
              <MacroMini label="Fat" val={totals.fat} target={profile.fatGoal} />
            </div>
          </div>
        </div>

        <div className="bg-indigo-600 rounded-[32px] p-6 md:p-8 text-white flex flex-col justify-between">
           <div className="flex items-center space-x-2 mb-4">
              <SparklesIcon className="w-4 h-4 text-blue-200" />
              <h3 className="font-bold text-xs uppercase tracking-wider">Mind Lab Balance</h3>
           </div>
           <div className="space-y-4 flex-1">
              <div className="flex items-center gap-3">
                 <CloudIcon className="w-6 h-6 text-white/40" />
                 <p className="text-xs font-bold">{mindCount}/3 Mindfulness Nodes Done</p>
              </div>
              <p className="text-[10px] text-white/60 leading-relaxed italic">
                 "{aiInsight.text.substring(0, 80)}..."
              </p>
           </div>
           <Link to="/mind-lab" className="mt-4 bg-white/10 p-3 rounded-xl text-[9px] font-black uppercase text-center hover:bg-white/20">Enter Mind Lab</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white rounded-[32px] p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col justify-between">
           <div className="flex justify-between items-center mb-4">
              <h3 className="text-base md:text-lg font-black text-slate-800 flex items-center gap-2">
                <AcademicCapIcon className="w-5 h-5 text-indigo-500" />
                AI Kitchen
              </h3>
           </div>
           <p className="text-xs text-slate-500 leading-relaxed mb-4">Synthesize custom recipes tailored to your current metabolic state.</p>
           <Link to="/recipes" className="w-full bg-slate-900 text-white text-center py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest">Start Lab</Link>
        </div>

        <div className="bg-white rounded-[32px] p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col relative overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 bg-blue-400/5 transition-all duration-1000" style={{ height: `${(waterTotal / profile.waterGoal) * 100}%` }}></div>
          <div className="relative z-10 flex flex-col h-full justify-between">
             <div className="flex justify-between items-center mb-6">
                <BeakerIcon className="w-10 h-10 text-blue-500" />
                <div className="text-right">
                   <p className="text-xl md:text-2xl font-black text-slate-900">{waterTotal} ml</p>
                   <p className="text-[9px] font-bold text-slate-400 uppercase">Goal: {profile.waterGoal}ml</p>
                </div>
             </div>
             <Link to="/log" className="w-full bg-blue-600 text-white text-center py-3 rounded-2xl text-xs font-black">Log Water</Link>
          </div>
        </div>

        {!profile.isPlatinum ? (
          <div className="bg-slate-100 rounded-[32px] p-8 flex flex-col items-center justify-center text-center border border-slate-200 border-dashed group relative overflow-hidden">
            <div className="absolute top-2 right-4 text-[8px] font-black uppercase tracking-widest text-slate-400">Sponsored Content</div>
            <SpeakerWaveIcon className="w-10 h-10 text-slate-300 mb-4 group-hover:scale-110 transition-transform" />
            <h4 className="text-sm font-black text-slate-800 mb-2">Upgrade to Orang9 Pro</h4>
            <p className="text-[10px] text-slate-500 leading-relaxed mb-6">Remove these sponsored blocks and unlock 1 monthly (1,000) or yearly (4,000) plans.</p>
            <Link to="/pricing" className="bg-slate-900 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              Upgrade <ArrowRightIcon className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="bg-slate-900 rounded-[32px] p-6 md:p-8 text-white flex flex-col justify-between">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-base md:text-lg font-black flex items-center gap-2">
                  <CalendarDaysIcon className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                  Bio-Plan
                </h3>
             </div>
             <div className="space-y-4">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                   <p className="text-xs font-bold leading-snug">Next: Neural Meditation Flow</p>
                </div>
             </div>
             <Link to="/planner" className="mt-4 text-blue-400 text-[9px] font-black uppercase text-center">View Schedule</Link>
          </div>
        )}
      </div>
    </div>
  );
};

const MacroMini = ({ label, val, target }: any) => {
  const pct = Math.min(100, (val / target) * 100);
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <span className="text-[8px] font-black text-slate-500 uppercase">{label}</span>
        <span className="text-[10px] font-black">{val}g</span>
      </div>
      <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
        <div className="bg-blue-500 h-full" style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
};

export default Dashboard;
