
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BoltIcon, 
  ArrowRightIcon, 
  SparklesIcon, 
  FireIcon, 
  ScaleIcon, 
  UserIcon,
  HeartIcon,
  CheckBadgeIcon,
  MoonIcon,
  FaceSmileIcon
} from '@heroicons/react/24/outline';
import { UserProfile } from '../types';

const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const totalSteps = 7; // Increased steps for more advanced questions

  const [form, setForm] = useState<any>({
    name: '',
    goal: 'maintain',
    activityLevel: 'moderate',
    restrictions: [],
    weight: 75,
    height: 180,
    age: 28,
    sex: 'other',
    sleepHours: 7,
    stressLevel: 'low'
  });

  const nextStep = () => setStep(s => Math.min(s + 1, totalSteps));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const completeOnboarding = () => {
    // Advanced Metabolic Algorithm (Mifflin-St Jeor Equation)
    let bmr = (10 * form.weight) + (6.25 * form.height) - (5 * form.age);
    if (form.sex === 'male') bmr += 5;
    else if (form.sex === 'female') bmr -= 161;

    const activityMultipliers: Record<string, number> = {
      'sedentary': 1.2,
      'light': 1.375,
      'moderate': 1.55,
      'very-active': 1.725
    };
    
    let tdee = bmr * (activityMultipliers[form.activityLevel] || 1.55);
    
    // Adjust for goals
    let calorieGoal = Math.round(tdee);
    if (form.goal === 'lose') calorieGoal -= 500;
    else if (form.goal === 'gain') calorieGoal += 500;

    const profile: UserProfile = {
      ...form,
      calorieGoal,
      proteinGoal: Math.round(form.weight * 2.2), // 2.2g per kg (high for performance)
      carbsGoal: Math.round((calorieGoal * 0.45) / 4),
      fatGoal: Math.round((calorieGoal * 0.25) / 9),
      waterGoal: Math.round(form.weight * 35),
      isPlatinum: false,
      xp: 0,
      level: 1,
      streak: 0,
      badges: []
    };

    localStorage.setItem('nutripulse_profile', JSON.stringify(profile));
    navigate('/');
  };

  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-blue-50 rounded-full blur-[120px] -z-10 opacity-30"></div>

      <div className="w-full max-w-2xl space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        <div className="space-y-6">
          <div className="flex justify-between items-end">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BoltIcon className="text-white w-5 h-5" />
              </div>
              <h1 className="text-lg font-black text-slate-800 uppercase tracking-widest">Pulse Activation</h1>
            </div>
            <span className="text-xs font-black text-slate-400">NODE {step} / {totalSteps}</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="min-h-[440px]">
          {step === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-3">
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">What shall we call <span className="text-blue-600">you?</span></h2>
                <p className="text-slate-500 text-lg">Identity is the primary biological key.</p>
              </div>
              <input 
                type="text" 
                placeholder="Subject Name"
                className="w-full bg-slate-50 border-none rounded-[32px] p-8 text-2xl font-black focus:ring-4 focus:ring-blue-100 placeholder:text-slate-200 transition-all"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                autoFocus
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-3">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Biological <span className="text-blue-600">Context.</span></h2>
                <p className="text-slate-500 text-lg">AI requires biological markers for precise metabolic math.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <button 
                  onClick={() => setForm({...form, sex: 'male'})}
                  className={`p-6 rounded-[28px] border-2 transition-all ${form.sex === 'male' ? 'bg-blue-600 text-white border-blue-600 shadow-xl' : 'bg-white border-slate-100 text-slate-400'}`}
                 >
                   <span className="text-2xl mb-2 block">♂️</span>
                   <span className="font-black uppercase tracking-widest text-xs">Male</span>
                 </button>
                 <button 
                  onClick={() => setForm({...form, sex: 'female'})}
                  className={`p-6 rounded-[28px] border-2 transition-all ${form.sex === 'female' ? 'bg-blue-600 text-white border-blue-600 shadow-xl' : 'bg-white border-slate-100 text-slate-400'}`}
                 >
                   <span className="text-2xl mb-2 block">♀️</span>
                   <span className="font-black uppercase tracking-widest text-xs">Female</span>
                 </button>
                 <button 
                  onClick={() => setForm({...form, sex: 'other'})}
                  className={`p-6 rounded-[28px] border-2 transition-all ${form.sex === 'other' ? 'bg-blue-600 text-white border-blue-600 shadow-xl' : 'bg-white border-slate-100 text-slate-400'}`}
                 >
                   <span className="text-2xl mb-2 block">⚥</span>
                   <span className="font-black uppercase tracking-widest text-xs">Other</span>
                 </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-3">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Body <span className="text-blue-600">Statistics.</span></h2>
                <p className="text-slate-500 text-lg">Foundational metrics for BMR calculation.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <MetricInput label="Weight (kg)" value={form.weight!} onChange={v => setForm({...form, weight: Number(v)})} />
                <MetricInput label="Height (cm)" value={form.height!} onChange={v => setForm({...form, height: Number(v)})} />
                <MetricInput label="Age" value={form.age!} onChange={v => setForm({...form, age: Number(v)})} />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-3">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Energy <span className="text-blue-600">Expenditure.</span></h2>
                <p className="text-slate-500 text-lg">AI adapts targets based on movement patterns.</p>
              </div>
              <div className="space-y-3">
                <ActivityRow title="Sedentary" desc="Office work, minimal displacement" active={form.activityLevel === 'sedentary'} onClick={() => setForm({...form, activityLevel: 'sedentary'})} />
                <ActivityRow title="Lightly Active" desc="1-3 movement nodes per week" active={form.activityLevel === 'light'} onClick={() => setForm({...form, activityLevel: 'light'})} />
                <ActivityRow title="Moderate" desc="High-density training 4-5 times" active={form.activityLevel === 'moderate'} onClick={() => setForm({...form, activityLevel: 'moderate'})} />
                <ActivityRow title="Elite Intensity" desc="Daily metabolic peak training" active={form.activityLevel === 'very-active'} onClick={() => setForm({...form, activityLevel: 'very-active'})} />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-3">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Recovery & <span className="text-blue-600">Stress.</span></h2>
                <p className="text-slate-500 text-lg">Biological performance depends on restorative cycles.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <MoonIcon className="w-4 h-4" /> Avg Sleep (Hours)
                  </label>
                  <input type="range" min="4" max="12" step="0.5" value={form.sleepHours} onChange={e => setForm({...form, sleepHours: Number(e.target.value)})} className="w-full accent-blue-600" />
                  <p className="text-xl font-black text-slate-900 text-center">{form.sleepHours} Hours</p>
                </div>
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <FaceSmileIcon className="w-4 h-4" /> Stress Index
                  </label>
                  <div className="flex gap-2">
                    {['low', 'medium', 'high'].map(lvl => (
                      <button 
                        key={lvl}
                        onClick={() => setForm({...form, stressLevel: lvl})}
                        className={`flex-1 py-3 rounded-2xl font-bold text-[10px] uppercase tracking-widest border-2 transition-all ${form.stressLevel === lvl ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-100 text-slate-300'}`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-3">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Primary <span className="text-blue-600">Directive.</span></h2>
                <p className="text-slate-500 text-lg">Pulse AI optimizes for your selected metabolic path.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <GoalCard title="Body Recomp" desc="Targeted fat loss" icon={<FireIcon className="w-6 h-6" />} active={form.goal === 'lose'} onClick={() => setForm({...form, goal: 'lose'})} />
                <HomeostasisCard title="Homeostasis" desc="Vitality & Longevity" icon={<HeartIcon className="w-6 h-6" />} active={form.goal === 'maintain'} onClick={() => setForm({...form, goal: 'maintain'})} />
                <GoalCard title="Hypertrophy" desc="Muscle & Power gain" icon={<BoltIcon className="w-6 h-6" />} active={form.goal === 'gain'} onClick={() => setForm({...form, goal: 'gain'})} />
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-3">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Culinary <span className="text-blue-600">Logic.</span></h2>
                <p className="text-slate-500 text-lg">Define dietary constraints for the Kitchen AI.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {['Vegan', 'Keto', 'Paleo', 'GF', 'Dairy-Free', 'Carnivore', 'Fasting-Ready'].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => {
                      const tags = form.restrictions || [];
                      setForm({...form, restrictions: tags.includes(tag) ? tags.filter((t: string) => t !== tag) : [...tags, tag]});
                    }}
                    className={`px-6 py-3 rounded-full font-bold text-sm border-2 transition-all ${form.restrictions?.includes(tag) ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-blue-200'}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4">
          {step > 1 && (
            <button 
              onClick={prevStep}
              className="px-8 py-5 rounded-[24px] font-black text-slate-400 hover:text-slate-900 transition-colors"
            >
              Back
            </button>
          )}
          <button 
            onClick={step === totalSteps ? completeOnboarding : nextStep}
            disabled={step === 1 && !form.name}
            className="flex-1 bg-slate-900 text-white py-5 rounded-[24px] font-black text-lg hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-30"
          >
            <span>{step === totalSteps ? 'Activate Ecosystem' : 'Proceed'}</span>
            <ArrowRightIcon className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
};

const GoalCard = ({ title, desc, icon, active, onClick }: any) => (
  <div 
    onClick={onClick}
    className={`p-6 rounded-[32px] border-2 cursor-pointer transition-all ${active ? 'bg-blue-600 border-blue-600 text-white shadow-2xl scale-105' : 'bg-white border-slate-100 text-slate-900 hover:border-blue-200 shadow-sm'}`}
  >
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${active ? 'bg-white/20' : 'bg-blue-50 text-blue-600'}`}>
      {icon}
    </div>
    <h3 className="font-black mb-1">{title}</h3>
    <p className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'text-blue-100' : 'text-slate-400'}`}>{desc}</p>
  </div>
);

const HomeostasisCard = ({ title, desc, icon, active, onClick }: any) => (
  <div 
    onClick={onClick}
    className={`p-6 rounded-[32px] border-2 cursor-pointer transition-all ${active ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-105' : 'bg-white border-slate-100 text-slate-900 hover:border-blue-200 shadow-sm'}`}
  >
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${active ? 'bg-white/10' : 'bg-indigo-50 text-indigo-600'}`}>
      {icon}
    </div>
    <h3 className="font-black mb-1">{title}</h3>
    <p className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'text-slate-400' : 'text-slate-400'}`}>{desc}</p>
  </div>
);

const MetricInput = ({ label, value, onChange }: any) => (
  <div className="space-y-3">
    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</label>
    <input 
      type="number"
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-slate-50 border-none rounded-[24px] p-6 text-xl font-black focus:ring-4 focus:ring-blue-100"
    />
  </div>
);

const ActivityRow = ({ title, desc, active, onClick }: any) => (
  <div 
    onClick={onClick}
    className={`p-6 rounded-[24px] border-2 cursor-pointer flex items-center justify-between transition-all ${active ? 'bg-blue-50 border-blue-600 text-blue-900' : 'bg-white border-slate-100 hover:border-blue-200'}`}
  >
    <div>
      <h3 className="font-black">{title}</h3>
      <p className="text-xs text-slate-500">{desc}</p>
    </div>
    {active && <CheckBadgeIcon className="w-6 h-6 text-blue-600" />}
  </div>
);

export default Onboarding;
