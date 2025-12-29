
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  BoltIcon, 
  PlusIcon, 
  TrophyIcon, 
  XMarkIcon, 
  SparklesIcon, 
  TrashIcon, 
  ClockIcon, 
  FireIcon,
  ChartBarIcon,
  BeakerIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  FlagIcon,
  MapPinIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';
import { WorkoutEntry, UserProfile, WorkoutGoal } from '../types';
import { estimateWorkoutCalories, generateWorkoutSuggestions, getWorkoutFuelAdvice } from '../geminiService';

interface WorkoutSuggestion {
  title: string;
  duration: number;
  intensity: string;
  focus: string;
  description: string;
  why: string;
  neuralRecoveryScore: number;
  preWorkoutAdvice: string;
  postWorkoutAdvice: string;
}

const Workouts: React.FC = () => {
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [goals, setGoals] = useState<WorkoutGoal[]>([]);
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [isEstimating, setIsEstimating] = useState(false);
  const [isSuggestingFuel, setIsSuggestingFuel] = useState(false);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [trendMetric, setTrendMetric] = useState<'calories' | 'duration'>('calories');
  
  const [profile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('nutripulse_profile');
    return saved ? JSON.parse(saved) : {
      name: 'User',
      goal: 'maintain',
      activityLevel: 'moderate'
    };
  });

  // Form states
  const [form, setForm] = useState({
    name: '',
    duration: '',
    intensity: 'Moderate',
    caloriesBurned: '',
    distance: '',
    preWorkoutNutrition: '',
    postWorkoutNutrition: ''
  });

  const [goalForm, setGoalForm] = useState({
    type: 'calories' as WorkoutGoal['type'],
    target: '',
    label: ''
  });

  useEffect(() => {
    const savedWorkouts = localStorage.getItem('nutripulse_workouts');
    if (savedWorkouts) setWorkouts(JSON.parse(savedWorkouts));

    const savedGoals = localStorage.getItem('nutripulse_workout_goals');
    if (savedGoals) setGoals(JSON.parse(savedGoals));
  }, []);

  const saveWorkouts = (newWorkouts: WorkoutEntry[]) => {
    setWorkouts(newWorkouts);
    localStorage.setItem('nutripulse_workouts', JSON.stringify(newWorkouts));
  };

  const saveGoals = (newGoals: WorkoutGoal[]) => {
    setGoals(newGoals);
    localStorage.setItem('nutripulse_workout_goals', JSON.stringify(newGoals));
  };

  const handleGenerateSuggestions = async () => {
    setIsGeneratingSuggestions(true);
    try {
      const res = await generateWorkoutSuggestions(profile, workouts);
      setSuggestions(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const trendData = useMemo(() => {
    const days = 7;
    const result = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toDateString();
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      
      const dayWorkouts = workouts.filter(w => new Date(w.timestamp).toDateString() === dateStr);
      const calories = dayWorkouts.reduce((acc, curr) => acc + curr.caloriesBurned, 0);
      const duration = dayWorkouts.reduce((acc, curr) => acc + curr.duration, 0);
      
      result.push({
        name: dayName,
        calories,
        duration,
        fullDate: dateStr
      });
    }
    return result;
  }, [workouts]);

  const activeGoalsWithProgress = useMemo(() => {
    return goals.map(goal => {
      const total = workouts.reduce((sum, w) => {
        if (goal.type === 'calories') return sum + w.caloriesBurned;
        if (goal.type === 'duration') return sum + w.duration;
        if (goal.type === 'distance') return sum + (w.distance || 0);
        return sum;
      }, 0);
      return { ...goal, current: total };
    });
  }, [goals, workouts]);

  const commonExercises = ["Running", "Cycling", "Swimming", "Weightlifting", "Yoga", "Walking", "HIIT", "Pilates"];
  const intensityLevels = [
    { label: "Very Light", desc: "Recovery / Casual" },
    { label: "Light", desc: "Slightly elevated HR" },
    { label: "Moderate", desc: "Steady exertion" },
    { label: "Vigorous", desc: "Heavy breathing" },
    { label: "Maximum", desc: "All-out effort" }
  ];

  const handleEstimate = async () => {
    if (!form.name || !form.duration) return;
    setIsEstimating(true);
    try {
      const res = await estimateWorkoutCalories(form.name, Number(form.duration), form.intensity);
      setForm({ ...form, caloriesBurned: res.caloriesBurned.toString() });
    } catch (err) {
      console.error(err);
      alert("Failed to estimate calories. Please enter manually.");
    } finally {
      setIsEstimating(false);
    }
  };

  const handleSuggestFuel = async () => {
    if (!form.name || !form.duration) return;
    setIsSuggestingFuel(true);
    try {
      const res = await getWorkoutFuelAdvice(form.name, Number(form.duration), form.intensity, profile.goal);
      setForm({
        ...form,
        preWorkoutNutrition: res.pre,
        postWorkoutNutrition: res.post
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSuggestingFuel(false);
    }
  };

  const useSuggestion = (s: WorkoutSuggestion) => {
    setForm({
      name: s.title,
      duration: s.duration.toString(),
      intensity: s.intensity,
      caloriesBurned: '',
      distance: '',
      preWorkoutNutrition: s.preWorkoutAdvice,
      postWorkoutNutrition: s.postWorkoutAdvice
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: WorkoutEntry = {
      id: Math.random().toString(36).substr(2, 9),
      name: form.name,
      duration: Number(form.duration),
      caloriesBurned: Number(form.caloriesBurned),
      distance: form.distance ? Number(form.distance) : undefined,
      type: form.intensity,
      timestamp: Date.now(),
      preWorkoutNutrition: form.preWorkoutNutrition,
      postWorkoutNutrition: form.postWorkoutNutrition
    };
    saveWorkouts([entry, ...workouts]);
    setShowModal(false);
    setForm({ name: '', duration: '', intensity: 'Moderate', caloriesBurned: '', distance: '', preWorkoutNutrition: '', postWorkoutNutrition: '' });
  };

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newGoal: WorkoutGoal = {
      id: Math.random().toString(36).substr(2, 9),
      type: goalForm.type,
      target: Number(goalForm.target),
      current: 0,
      label: goalForm.label || `${goalForm.type.charAt(0).toUpperCase() + goalForm.type.slice(1)} Target`
    };
    saveGoals([...goals, newGoal]);
    setShowGoalModal(false);
    setGoalForm({ type: 'calories', target: '', label: '' });
  };

  const deleteWorkout = (id: string) => {
    saveWorkouts(workouts.filter(w => w.id !== id));
  };

  const deleteGoal = (id: string) => {
    saveGoals(goals.filter(g => g.id !== id));
  };

  const totalCaloriesToday = workouts
    .filter(w => new Date(w.timestamp).toDateString() === new Date().toDateString())
    .reduce((sum, w) => sum + w.caloriesBurned, 0);

  const totalDistanceToday = workouts
    .filter(w => new Date(w.timestamp).toDateString() === new Date().toDateString())
    .reduce((sum, w) => sum + (w.distance || 0), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Fitness Lab</h2>
          <p className="text-slate-500 mt-1">Track your exertion and metabolic progress.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setShowGoalModal(true)}
            className="bg-white text-slate-700 border border-slate-200 p-3 rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center space-x-2 px-6 font-bold text-sm"
          >
            <FlagIcon className="w-5 h-5 text-slate-400" />
            <span>Set Goal</span>
          </button>
          <button 
            onClick={handleGenerateSuggestions}
            disabled={isGeneratingSuggestions}
            className="bg-blue-50 text-blue-600 border border-blue-100 p-3 rounded-2xl hover:bg-blue-100 transition-all flex items-center justify-center space-x-2 px-6 font-bold text-sm"
          >
            <SparklesIcon className={`w-5 h-5 ${isGeneratingSuggestions ? 'animate-spin' : ''}`} />
            <span>Neural Trainer</span>
          </button>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-slate-900 text-white p-3 rounded-2xl hover:bg-slate-800 shadow-lg shadow-slate-200 transition-all flex items-center justify-center space-x-2 px-8 font-black"
          >
            <PlusIcon className="w-6 h-6" />
            <span>Log Activity</span>
          </button>
        </div>
      </header>

      {/* Goals Progress Section */}
      {activeGoalsWithProgress.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeGoalsWithProgress.map(goal => {
            const progress = Math.min(100, (goal.current / goal.target) * 100);
            return (
              <div key={goal.id} className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 mb-1">{goal.label}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {goal.type === 'distance' ? `${goal.current.toFixed(1)} / ${goal.target} km` : 
                       goal.type === 'duration' ? `${goal.current} / ${goal.target} min` :
                       `${goal.current} / ${goal.target} kcal`}
                    </p>
                  </div>
                  <button onClick={() => deleteGoal(goal.id)} className="text-slate-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all">
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
                <div className="h-2 bg-slate-50 rounded-full overflow-hidden mb-2">
                  <div 
                    className={`h-full transition-all duration-1000 ${progress >= 100 ? 'bg-emerald-500' : 'bg-blue-600'}`} 
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                  <span className={progress >= 100 ? 'text-emerald-500' : 'text-slate-400'}>
                    {progress.toFixed(0)}% Completed
                  </span>
                  {progress >= 100 && <CheckCircleIcon className="w-3 h-3 text-emerald-500" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AI Suggestions Section - Neural Performance Lab */}
      {(isGeneratingSuggestions || suggestions.length > 0) && (
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CpuChipIcon className="w-6 h-6 text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Neural Performance Lab</h3>
            </div>
            {isGeneratingSuggestions && (
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest animate-pulse">Syncing Biological Hub...</span>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {isGeneratingSuggestions ? (
              [1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-[40px] p-8 border border-slate-100 h-[380px] animate-pulse">
                   <div className="w-16 h-6 bg-slate-100 rounded-full mb-4"></div>
                   <div className="w-3/4 h-8 bg-slate-100 rounded-xl mb-6"></div>
                   <div className="space-y-4">
                      <div className="w-full h-20 bg-slate-50 rounded-2xl"></div>
                      <div className="w-full h-12 bg-slate-50 rounded-2xl"></div>
                   </div>
                </div>
              ))
            ) : (
              suggestions.map((s, idx) => (
                <div key={idx} className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-xl hover:border-blue-100 transition-all group relative overflow-hidden">
                  <div className={`absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-150`}></div>
                  
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <span className="bg-blue-600 text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider shadow-lg shadow-blue-100">{s.focus}</span>
                      <div className="text-right">
                         <p className="text-xl font-black text-slate-900">{s.neuralRecoveryScore}%</p>
                         <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">CNS Load</p>
                      </div>
                    </div>
                    
                    <h4 className="text-2xl font-black text-slate-900 mb-2 leading-tight group-hover:text-blue-600 transition-colors">{s.title}</h4>
                    <p className="text-xs text-slate-500 mb-6 leading-relaxed font-medium">{s.description}</p>
                    
                    <div className="flex items-center space-x-6 mb-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900">{s.duration}m</span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Volume</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900">{s.intensity}</span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Intensity</span>
                      </div>
                    </div>
                    
                    <div className="space-y-3 mb-8">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[9px] font-black text-blue-600 uppercase mb-1 flex items-center gap-1.5">
                          <SparklesIcon className="w-3.5 h-3.5" /> Neural Reasoning
                        </p>
                        <p className="text-[11px] text-slate-600 italic font-medium">"{s.why}"</p>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => useSuggestion(s)}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-slate-100 active:scale-95"
                  >
                    Activate Protocol
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Workout Trends Section */}
      <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <ChartBarIcon className="w-6 h-6 text-blue-500" />
              Metabolic Trends
            </h3>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Last 7 Days Output</p>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setTrendMetric('calories')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${trendMetric === 'calories' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
            >
              Calories
            </button>
            <button 
              onClick={() => setTrendMetric('duration')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${trendMetric === 'duration' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
            >
              Duration
            </button>
          </div>
        </div>
        
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ fontWeight: 800, color: '#1e293b', marginBottom: '4px' }}
                itemStyle={{ fontSize: '12px', fontWeight: 600 }}
              />
              <Area 
                type="monotone" 
                dataKey={trendMetric} 
                stroke="#2563eb" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorMetric)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/20 rounded-full -mr-10 -mt-10 blur-2xl"></div>
             <h4 className="text-blue-400 font-black uppercase tracking-widest text-[10px] mb-4">Daily Burn</h4>
             <div className="flex items-baseline space-x-2">
               <span className="text-4xl font-black">{totalCaloriesToday}</span>
               <span className="text-slate-400 font-bold text-sm">kcal</span>
             </div>
             <p className="text-xs text-slate-400 mt-2">Active calories burned today</p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
             <h4 className="text-slate-400 font-black uppercase tracking-widest text-[10px] mb-4">Daily Mobility</h4>
             <div className="flex items-baseline space-x-2">
               <span className="text-4xl font-black text-slate-900">{totalDistanceToday.toFixed(1)}</span>
               <span className="text-slate-400 font-bold text-sm">km</span>
             </div>
             <p className="text-xs text-slate-400 mt-2">Total distance logged today</p>
          </div>

          <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
            <TrophyIcon className="w-8 h-8 text-amber-500 mb-3" />
            <h4 className="font-bold text-amber-900">Elite Level</h4>
            <p className="text-xs text-amber-700 mt-1">You've logged {workouts.length} activities. Keep pushing your limits!</p>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <BoltIcon className="w-5 h-5 text-blue-500" /> Activity Thread
            </h3>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {workouts.length > 0 ? workouts.map(workout => (
                <div key={workout.id} className="group flex flex-col p-5 bg-slate-50 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">
                        {workout.name.toLowerCase().includes('run') ? '🏃' : 
                        workout.name.toLowerCase().includes('cycle') ? '🚴' :
                        workout.name.toLowerCase().includes('swim') ? '🏊' :
                        workout.name.toLowerCase().includes('weight') ? '🏋️' : '🔥'}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{workout.name}</p>
                        <div className="flex space-x-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <span>{workout.duration} Min</span>
                          {workout.distance && <span>• {workout.distance} km</span>}
                          <span>•</span>
                          <span className="text-blue-500">{workout.type} Intensity</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <p className="font-black text-slate-900">{workout.caloriesBurned} kcal</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Burned</p>
                      </div>
                      <button 
                        onClick={() => deleteWorkout(workout.id)}
                        className="text-slate-300 hover:text-rose-500 transition-colors p-2"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="py-20 text-center opacity-30 flex flex-col items-center">
                  <BoltIcon className="w-16 h-16 mb-4" />
                  <p className="font-medium">No activity in the current cycle.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Goal Setting Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white rounded-[40px] w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center shrink-0">
                <h3 className="text-2xl font-black text-slate-900">Set Fitness Goal</h3>
                <button onClick={() => setShowGoalModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <XMarkIcon className="w-6 h-6 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleGoalSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Goal Name</label>
                  <input 
                    type="text"
                    placeholder="e.g. Weekly Cardio Target"
                    value={goalForm.label}
                    onChange={e => setGoalForm({...goalForm, label: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Metric Type</label>
                    <select 
                      value={goalForm.type}
                      onChange={e => setGoalForm({...goalForm, type: e.target.value as any})}
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-200"
                    >
                      <option value="calories">Calories</option>
                      <option value="duration">Duration (min)</option>
                      <option value="distance">Distance (km)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Target Value</label>
                    <input 
                      type="number" required
                      placeholder="0"
                      value={goalForm.target}
                      onChange={e => setGoalForm({...goalForm, target: e.target.value})}
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-black text-lg hover:bg-blue-600 transition-all shadow-xl shadow-slate-200"
                >
                  Save Goal
                </button>
              </form>
           </div>
        </div>
      )}

      {/* Activity Log Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] w-full max-w-xl max-h-[90vh] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center shrink-0">
              <h3 className="text-2xl font-black text-slate-900">Log Activity</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <XMarkIcon className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                <label className="block text-xs font-bold text-slate-400 uppercase">Activity Name</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                  {commonExercises.map(ex => (
                    <button 
                      key={ex}
                      type="button"
                      onClick={() => setForm({...form, name: ex})}
                      className={`text-[10px] font-bold p-2 rounded-xl border transition-all ${form.name === ex ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-500 border-slate-200 hover:border-blue-200'}`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
                <input 
                  type="text" required
                  placeholder="Or type custom activity..."
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase">Duration (Min)</label>
                  <div className="relative">
                    <ClockIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                    <input 
                      type="number" required
                      value={form.duration}
                      onChange={e => setForm({...form, duration: e.target.value})}
                      placeholder="e.g. 45"
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase">Distance (KM - Optional)</label>
                  <div className="relative">
                    <MapPinIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                    <input 
                      type="number"
                      value={form.distance}
                      onChange={e => setForm({...form, distance: e.target.value})}
                      placeholder="e.g. 5.2"
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase">Intensity Level</label>
                  <select 
                    value={form.intensity}
                    onChange={e => setForm({...form, intensity: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-blue-200 font-bold appearance-none cursor-pointer"
                  >
                    {intensityLevels.map(level => (
                      <option key={level.label} value={level.label}>
                        {level.label} ({level.desc})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase flex justify-between">
                    <span>Calories Burned</span>
                    <button 
                      type="button"
                      onClick={handleEstimate}
                      disabled={isEstimating || !form.name || !form.duration}
                      className="text-blue-600 hover:text-blue-700 flex items-center gap-1 normal-case disabled:opacity-40"
                    >
                      <SparklesIcon className="w-3 h-3" /> {isEstimating ? 'Est...' : 'AI Est'}
                    </button>
                  </label>
                  <div className="relative">
                    <FireIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                    <input 
                      type="number" required
                      value={form.caloriesBurned}
                      onChange={e => setForm({...form, caloriesBurned: e.target.value})}
                      placeholder="0"
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-blue-200 font-black"
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-black text-lg hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 shrink-0"
              >
                Complete Entry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Workouts;
