
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  UserCircleIcon, 
  AdjustmentsHorizontalIcon, 
  ShieldCheckIcon, 
  BeakerIcon, 
  FireIcon, 
  CheckBadgeIcon, 
  SparklesIcon,
  CreditCardIcon,
  DocumentTextIcon,
  BanknotesIcon,
  ArrowRightIcon,
  StarIcon,
  TrophyIcon
} from '@heroicons/react/24/outline';
import { UserProfile, Badge } from '../types';

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'achievements' | 'billing'>('stats');
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Alex Thompson',
    weight: 78.5,
    height: 180,
    age: 28,
    goal: 'lose',
    activityLevel: 'moderate',
    waterGoal: 3000,
    proteinGoal: 150,
    carbsGoal: 250,
    fatGoal: 80,
    calorieGoal: 2500,
    isPlatinum: false,
    xp: 450,
    level: 2,
    streak: 3,
    badges: ['b1', 'b2']
  });

  const badges: Badge[] = [
    { id: 'b1', name: 'Early Bird', icon: '☀️', description: 'Log a meal before 7 AM' },
    { id: 'b2', name: 'Fiber Master', icon: '🥗', description: 'Hit fiber goal for 3 days' },
    { id: 'b3', name: 'Water Warrior', icon: '💧', description: '3 day hydration streak' },
    { id: 'b4', name: 'Iron Pulse', icon: '🏋️', description: 'Complete 5 workouts in a week' },
    { id: 'b5', name: 'Macro Ninja', icon: '🥷', description: 'Hit protein target 5 days in a row' },
    { id: 'b6', name: 'Visualist', icon: '📸', description: 'Scan 10 meals with Pulse AI' },
  ];

  useEffect(() => {
    const saved = localStorage.getItem('nutripulse_profile');
    if (saved) {
      setProfile(JSON.parse(saved));
    }
  }, []);

  const updateProfile = (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    localStorage.setItem('nutripulse_profile', JSON.stringify(newProfile));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center border-4 border-white shadow-xl overflow-hidden">
            <UserCircleIcon className="w-16 h-16 text-blue-500" />
          </div>
          {profile.isPlatinum && (
            <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-1 rounded-full shadow-lg border-2 border-white">
              <CheckBadgeIcon className="w-5 h-5 text-white" />
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-black text-slate-800">{profile.name}</h2>
            {profile.isPlatinum && (
              <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">Platinum Member</span>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1">
            <p className="text-slate-500 font-medium">Pulse Member • Level {profile.level}</p>
            <div className="flex items-center gap-1 bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-orange-100">
               <FireIcon className="w-2.5 h-2.5" /> {profile.streak} Day Streak
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex bg-white p-1.5 rounded-[24px] border border-slate-100 w-fit overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('stats')}
          className={`px-6 py-2.5 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === 'stats' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Bio Profile
        </button>
        <button 
          onClick={() => setActiveTab('achievements')}
          className={`px-6 py-2.5 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === 'achievements' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Achievements
        </button>
        <button 
          onClick={() => setActiveTab('billing')}
          className={`px-6 py-2.5 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === 'billing' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Billing
        </button>
      </div>

      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-left-4 duration-300">
          <section className="bg-white rounded-[40px] p-8 lg:p-10 border border-slate-100 shadow-sm">
            <div className="flex items-center space-x-2 mb-8">
              <AdjustmentsHorizontalIcon className="w-5 h-5 text-blue-600" />
              <h3 className="font-black text-slate-800 uppercase tracking-wider text-sm">Bio Stats & Goals</h3>
            </div>
            <div className="space-y-6">
              <EditableStatRow 
                label="Weight (kg)" 
                value={profile.weight} 
                onChange={(v) => updateProfile({ weight: Number(v) })} 
              />
              
              <div className="pt-6 border-t border-slate-50 space-y-6">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nutritional Targets</h4>
                <EditableStatRow 
                  label="Calorie Goal" 
                  value={profile.calorieGoal} 
                  icon={<FireIcon className="w-3 h-3" />}
                  onChange={(v) => updateProfile({ calorieGoal: Number(v) })} 
                />
                <EditableStatRow 
                  label="Protein (g)" 
                  value={profile.proteinGoal} 
                  onChange={(v) => updateProfile({ proteinGoal: Number(v) })} 
                />
                <EditableStatRow 
                  label="Carbs (g)" 
                  value={profile.carbsGoal} 
                  onChange={(v) => updateProfile({ carbsGoal: Number(v) })} 
                />
                <EditableStatRow 
                  label="Fat (g)" 
                  value={profile.fatGoal} 
                  onChange={(v) => updateProfile({ fatGoal: Number(v) })} 
                />
                <EditableStatRow 
                  label="Water (ml)" 
                  value={profile.waterGoal} 
                  icon={<BeakerIcon className="w-3 h-3" />}
                  onChange={(v) => updateProfile({ waterGoal: Number(v) })} 
                />
              </div>
            </div>
          </section>

          <div className="space-y-6">
            <section className="bg-white rounded-[40px] p-8 lg:p-10 border border-slate-100 shadow-sm">
              <div className="flex items-center space-x-2 mb-8">
                <ShieldCheckIcon className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-slate-800 uppercase tracking-wider text-sm">Health Connect</h3>
              </div>
              <div className="space-y-4">
                <IntegrationToggle name="Apple Health" active={true} />
                <IntegrationToggle name="PulseBottle Pro" active={true} />
                <IntegrationToggle name="PulseScale v3" active={true} />
                <IntegrationToggle name="Google Fit" active={false} />
              </div>
            </section>

            {!profile.isPlatinum && (
              <Link to="/pricing" className="block bg-slate-900 rounded-[40px] p-8 text-white relative overflow-hidden group hover:scale-[1.02] transition-all">
                <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center border border-blue-500/20">
                      <SparklesIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-black">Go Platinum</h3>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed">Unlock the full biological AI engine, unlimited scans, and 24/7 coaching.</p>
                  <div className="bg-blue-600 text-center py-5 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-500/20">
                    See Plans
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm text-center space-y-2">
                 <p className="text-4xl">🏆</p>
                 <p className="text-2xl font-black text-slate-900">{profile.xp}</p>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total XP</p>
              </div>
              <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm text-center space-y-2">
                 <p className="text-4xl">⭐</p>
                 <p className="text-2xl font-black text-slate-900">{profile.level}</p>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Level</p>
              </div>
              <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm text-center space-y-2">
                 <p className="text-4xl">🏅</p>
                 <p className="text-2xl font-black text-slate-900">{profile.badges.length}</p>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Badges Earned</p>
              </div>
           </div>

           <div className="bg-white rounded-[40px] p-8 lg:p-12 border border-slate-100 shadow-sm">
              <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-2">
                <StarIcon className="w-6 h-6 text-amber-500" />
                Badge Gallery
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                 {badges.map(badge => {
                   const isEarned = profile.badges.includes(badge.id);
                   return (
                     <div 
                      key={badge.id} 
                      className={`p-6 rounded-[32px] border transition-all text-center flex flex-col items-center gap-3 ${isEarned ? 'bg-blue-50 border-blue-100' : 'bg-slate-50 border-transparent opacity-40 grayscale'}`}
                     >
                        <div className="text-4xl mb-2">{badge.icon}</div>
                        <p className="font-black text-slate-800 text-sm leading-tight">{badge.name}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase leading-tight">{badge.description}</p>
                        {isEarned && <CheckBadgeIcon className="w-4 h-4 text-blue-600 mt-2" />}
                     </div>
                   );
                 })}
              </div>
           </div>
        </div>
      )}

      {activeTab === 'billing' && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Current Plan Card */}
            <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-sm flex flex-col justify-between h-full">
               <div className="space-y-6">
                 <div className="flex justify-between items-start">
                    <h3 className="text-xl font-black text-slate-900">Current Plan</h3>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${profile.isPlatinum ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                      {profile.isPlatinum ? 'Active' : 'Free Tier'}
                    </span>
                 </div>
                 
                 <div className="space-y-1">
                   <p className="text-3xl font-black text-slate-900">{profile.isPlatinum ? 'Platinum AI' : 'Core Plan'}</p>
                   <p className="text-sm font-bold text-slate-400">{profile.isPlatinum ? '$14.99 / Month' : '$0.00 / Always'}</p>
                 </div>

                 <div className="space-y-4">
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                      <div className="w-5 h-5 bg-blue-50 rounded-full flex items-center justify-center"><ArrowRightIcon className="w-3 h-3 text-blue-600" /></div>
                      {profile.isPlatinum ? 'Unlimited Visual Scans' : '3 Scans Per Day'}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                      <div className="w-5 h-5 bg-blue-50 rounded-full flex items-center justify-center"><ArrowRightIcon className="w-3 h-3 text-blue-600" /></div>
                      {profile.isPlatinum ? '24/7 Live Voice Coach' : 'Text Assistant Only'}
                    </div>
                 </div>
               </div>

               <div className="mt-10">
                 {profile.isPlatinum ? (
                   <button 
                    onClick={() => updateProfile({ isPlatinum: false })}
                    className="w-full bg-slate-50 text-slate-400 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-50 hover:text-rose-600 transition-all"
                   >
                     Cancel Subscription
                   </button>
                 ) : (
                   <Link 
                    to="/pricing"
                    className="w-full block text-center bg-blue-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200"
                   >
                     Upgrade Now
                   </Link>
                 )}
               </div>
            </div>

            {/* Payment Method Card */}
            <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-sm space-y-8">
               <h3 className="text-xl font-black text-slate-900">Payment Method</h3>
               
               {profile.isPlatinum ? (
                 <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-6">
                    <div className="flex justify-between items-center">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center">
                             <CreditCardIcon className="w-6 h-6 text-slate-400" />
                          </div>
                          <div>
                             <p className="text-sm font-black text-slate-900">•••• 4242</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase">Exp 12/28</p>
                          </div>
                       </div>
                       <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Edit</button>
                    </div>
                    <div className="pt-6 border-t border-slate-100 space-y-2">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Next Billing Date</p>
                       <p className="text-sm font-black text-slate-900">November 24, 2024</p>
                    </div>
                 </div>
               ) : (
                 <div className="h-48 border-2 border-dashed border-slate-100 rounded-3xl flex flex-col items-center justify-center text-slate-300 gap-3">
                    <BanknotesIcon className="w-10 h-10 opacity-20" />
                    <p className="text-xs font-bold uppercase tracking-widest">No payment method on file</p>
                 </div>
               )}

               <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recent Invoices</p>
                  <div className="space-y-2">
                     <InvoiceItem date="Oct 24, 2024" amount="$14.99" />
                     <InvoiceItem date="Sep 24, 2024" amount="$14.99" />
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InvoiceItem = ({ date, amount }: { date: string, amount: string }) => (
  <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors cursor-pointer group">
    <div className="flex items-center gap-3">
       <DocumentTextIcon className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
       <span className="text-xs font-bold text-slate-600">{date}</span>
    </div>
    <span className="text-xs font-black text-slate-900">{amount}</span>
  </div>
);

const EditableStatRow = ({ label, value, onChange, icon }: { label: string, value: string | number, onChange: (v: string) => void, icon?: React.ReactNode }) => (
  <div className="flex justify-between items-center">
    <span className="text-slate-400 text-sm font-bold flex items-center gap-1.5 uppercase tracking-wider">
      {label} {icon}
    </span>
    <input 
      type="number" 
      value={value} 
      onChange={(e) => onChange(e.target.value)}
      className="w-24 bg-slate-50 border-none rounded-xl p-2 text-right font-black text-slate-900 focus:ring-2 focus:ring-blue-200"
    />
  </div>
);

const IntegrationToggle = ({ name, active }: { name: string, active: boolean }) => (
  <div className="flex justify-between items-center p-5 bg-slate-50 rounded-[28px] hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-slate-100">
    <span className="font-black text-slate-700 text-sm">{name}</span>
    <div className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${active ? 'bg-emerald-500' : 'bg-slate-200'}`}>
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${active ? 'right-1' : 'left-1'}`}></div>
    </div>
  </div>
);

export default Profile;
