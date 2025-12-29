
import React, { useState, useEffect } from 'react';
import { 
  TrophyIcon, 
  UsersIcon, 
  SparklesIcon, 
  FireIcon, 
  UserGroupIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { LeaderboardEntry, UserProfile } from '../types';

const Community: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  
  const [leaderboard] = useState<LeaderboardEntry[]>([
    { rank: 1, name: "Sarah K.", xp: 12540, level: 24 },
    { rank: 2, name: "Marcus V.", xp: 11200, level: 21 },
    { rank: 3, name: "Jin Woo", xp: 10850, level: 20 },
    { rank: 4, name: "You", xp: 0, level: 1, isCurrentUser: true }, // Will be updated from profile
    { rank: 5, name: "Elena R.", xp: 9400, level: 18 },
    { rank: 6, name: "David G.", xp: 8200, level: 16 },
    { rank: 7, name: "Mia L.", xp: 7900, level: 15 },
  ]);

  useEffect(() => {
    const saved = localStorage.getItem('nutripulse_profile');
    if (saved) {
      const p = JSON.parse(saved);
      setProfile(p);
    }
  }, []);

  const sortedLeaderboard = leaderboard.map(entry => {
    if (entry.isCurrentUser && profile) {
      return { ...entry, xp: profile.xp || 450, level: profile.level || 2, name: profile.name };
    }
    return entry;
  }).sort((a, b) => b.xp - a.xp).map((entry, idx) => ({ ...entry, rank: idx + 1 }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Pulse Community</h2>
        <p className="text-slate-500 mt-1">Connect with other Pulse users and compete for the top metabolic rank.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leaderboard */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <TrophyIcon className="w-6 h-6 text-amber-500" />
                <h3 className="text-xl font-black text-slate-900">Global Leaderboard</h3>
              </div>
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button className="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-white shadow-sm text-blue-600">World</button>
                <button className="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-500">Friends</button>
              </div>
            </div>
            
            <div className="p-2">
              <div className="space-y-1">
                {sortedLeaderboard.map((entry) => (
                  <div 
                    key={entry.rank} 
                    className={`flex items-center justify-between p-4 rounded-[24px] transition-all ${entry.isCurrentUser ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' : 'hover:bg-slate-50'}`}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`w-8 text-center font-black ${entry.rank <= 3 && !entry.isCurrentUser ? 'text-amber-500 text-lg' : entry.isCurrentUser ? 'text-white' : 'text-slate-300'}`}>
                        {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank}
                      </span>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${entry.isCurrentUser ? 'bg-white/20' : 'bg-slate-100 text-slate-400'}`}>
                        {entry.name[0]}
                      </div>
                      <div>
                        <p className={`font-black ${entry.isCurrentUser ? 'text-white' : 'text-slate-900'}`}>{entry.name}</p>
                        <p className={`text-[10px] font-bold uppercase tracking-widest ${entry.isCurrentUser ? 'text-blue-100' : 'text-slate-400'}`}>Level {entry.level}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-black ${entry.isCurrentUser ? 'text-white' : 'text-slate-900'}`}>{entry.xp.toLocaleString()} XP</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${entry.isCurrentUser ? 'text-blue-100' : 'text-slate-400'}`}>Pulse Points</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-[40px] p-8 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <FireIcon className="w-8 h-8 text-orange-500" />
                <h3 className="text-xl font-black">Active Challenge</h3>
              </div>
              <p className="text-slate-400 text-sm font-medium">"The Glycemic Guardian" — Log 7 consecutive days with carbs within 10% of your target.</p>
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-blue-400">
                  <span>Progress</span>
                  <span>4 / 7 Days</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 w-[57%]"></div>
                </div>
              </div>
              <button className="w-full bg-blue-600 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all">Join Next Event</button>
            </div>
          </div>

          <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <UserGroupIcon className="w-6 h-6 text-blue-500" />
              <h3 className="text-lg font-black text-slate-900">Local Clubs</h3>
            </div>
            <div className="space-y-4">
              <ClubItem name="Bay Area Runners" members={124} active={true} />
              <ClubItem name="Metabolic Masters" members={45} active={false} />
              <ClubItem name="Vegan Vitality" members={89} active={true} />
            </div>
            <button className="w-full bg-slate-50 text-slate-400 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all">Browse All Clubs</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ClubItem = ({ name, members, active }: { name: string, members: number, active: boolean }) => (
  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group cursor-pointer hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-slate-100">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-lg shadow-sm">{name[0]}</div>
      <div>
        <p className="text-sm font-black text-slate-800">{name}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{members} Pulse Members</p>
      </div>
    </div>
    {active && <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>}
  </div>
);

export default Community;
