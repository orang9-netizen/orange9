
import React, { useState, useEffect } from 'react';
import { getMetabolicPlan } from '../geminiService';
import { SparklesIcon, FireIcon, ClockIcon, InformationCircleIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { FoodLogEntry, UserProfile, MealPlanItem } from '../types';

const BioPlanner: React.FC = () => {
  const [plans, setPlans] = useState<MealPlanItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const [profile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('nutripulse_profile');
    return saved ? JSON.parse(saved) : { goal: 'maintain', calorieGoal: 2000, proteinGoal: 100, carbsGoal: 200, fatGoal: 60 };
  });

  const [logs] = useState<FoodLogEntry[]>(() => {
    const saved = localStorage.getItem('nutripulse_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const todayLogs = logs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString());
  const totals = todayLogs.reduce((acc, curr) => ({
    calories: acc.calories + curr.calories,
    protein: acc.protein + curr.protein,
    carbs: acc.carbs + curr.carbs,
    fat: acc.fat + curr.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const fetchPlan = async () => {
    setIsLoading(true);
    try {
      const remainingCals = profile.calorieGoal - totals.calories;
      const remainingMacros = {
        p: profile.proteinGoal - totals.protein,
        c: profile.carbsGoal - totals.carbs,
        f: profile.fatGoal - totals.fat
      };
      const res = await getMetabolicPlan(remainingCals, remainingMacros, profile.goal);
      setPlans(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800">Bio-Planner</h2>
          <p className="text-slate-500 mt-1">AI-driven metabolic navigation based on your day so far.</p>
        </div>
        <button 
          onClick={fetchPlan}
          className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-black uppercase hover:bg-blue-100 transition-all flex items-center gap-2"
        >
          <SparklesIcon className="w-4 h-4" /> Recalculate
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-3xl p-6 text-white">
            <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-4">Daily Budget Remaining</p>
            <div className="flex items-baseline gap-2 mb-6">
               <span className="text-4xl font-black">{Math.max(0, profile.calorieGoal - totals.calories)}</span>
               <span className="text-slate-400 text-sm">kcal</span>
            </div>
            <div className="space-y-4">
               <MacroLine label="P" current={totals.protein} target={profile.proteinGoal} />
               <MacroLine label="C" current={totals.carbs} target={profile.carbsGoal} />
               <MacroLine label="F" current={totals.fat} target={profile.fatGoal} />
            </div>
          </div>
          
          <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
            <InformationCircleIcon className="w-6 h-6 text-blue-500 mb-3" />
            <p className="text-xs text-blue-700 leading-relaxed font-medium">
              NutriPulse AI analyzes your insulin response window and suggests meals that keep your blood sugar stable while meeting your macro quotas.
            </p>
          </div>
        </div>

        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="space-y-4">
               {[1,2,3].map(i => <div key={i} className="h-32 bg-slate-100 rounded-3xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="space-y-6">
              {plans.map((meal, idx) => (
                <div key={idx} className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col md:flex-row gap-8">
                  <div className="shrink-0 md:w-24 flex flex-col items-center justify-center border-r border-slate-50 pr-8">
                    <ClockIcon className="w-6 h-6 text-blue-500 mb-1" />
                    <span className="text-sm font-black text-slate-800">{meal.time}</span>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xl font-black text-slate-900">{meal.name}</h4>
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mt-1">{meal.suggestion}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-slate-900">{meal.calories} kcal</p>
                        <div className="flex gap-2 text-[10px] font-bold text-slate-400 mt-1">
                          <span>P:{meal.macros.p}g</span>
                          <span>C:{meal.macros.c}g</span>
                          <span>F:{meal.macros.f}g</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl flex items-start gap-3">
                       <SparklesIcon className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                       <p className="text-xs text-slate-500 leading-relaxed italic">"{meal.why}"</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MacroLine = ({ label, current, target }: any) => {
  const pct = Math.min(100, (current / target) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] font-bold">
        <span className="text-slate-500">{label}</span>
        <span>{Math.max(0, target - current)}g left</span>
      </div>
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-blue-500" style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
}

export default BioPlanner;
