
import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './views/Dashboard';
import FoodLogger from './views/FoodLogger';
import Workouts from './views/Workouts';
import Profile from './views/Profile';
import Recipes from './views/Recipes';
import LiveCoach from './views/LiveCoach';
import Pricing from './views/Pricing';
import Checkout from './views/Checkout';
import BioPlanner from './views/BioPlanner';
import ProgressGallery from './views/ProgressGallery';
import Onboarding from './views/Onboarding';
import Community from './views/Community';
import Auth from './views/Auth';
import PulseJournal from './views/PulseJournal';
import SubscriptionGateway from './views/SubscriptionGateway';
import MindLab from './views/MindLab';
import { 
  HomeIcon, 
  PlusCircleIcon, 
  BoltIcon, 
  UserCircleIcon,
  ChartBarIcon,
  BeakerIcon,
  SparklesIcon,
  CreditCardIcon,
  CalendarDaysIcon,
  PhotoIcon,
  TrophyIcon,
  BookOpenIcon,
  WalletIcon,
  AcademicCapIcon,
  MoonIcon,
  XMarkIcon,
  SpeakerWaveIcon
} from '@heroicons/react/24/outline';

const SponsoredBanner = () => {
  const [isVisible, setIsVisible] = useState(true);
  if (!isVisible) return null;

  return (
    <div className="bg-slate-900 text-white p-3 md:p-4 rounded-2xl flex items-center justify-between mb-8 animate-in slide-in-from-top duration-500 relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-transparent opacity-50"></div>
      <div className="flex items-center gap-4 relative z-10">
        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
           <SpeakerWaveIcon className="w-6 h-6 text-blue-400" />
        </div>
        <div>
           <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Sponsored Bio-Tip</p>
           <p className="text-xs md:text-sm font-bold">Try "Hydro-Pulse" electrolytes for 2x faster recovery.</p>
        </div>
      </div>
      <div className="flex items-center gap-3 relative z-10">
        <Link to="/pricing" className="bg-white text-slate-900 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">Remove Ads</Link>
        <button onClick={() => setIsVisible(false)} className="p-1 hover:bg-white/10 rounded-full">
           <XMarkIcon className="w-4 h-4 text-slate-500" />
        </button>
      </div>
    </div>
  );
};

const SidebarLink = ({ to, children, icon: Icon }: { to: string, children?: React.ReactNode, icon: any }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
        isActive 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
          : 'text-slate-500 hover:bg-slate-100'
      }`}
    >
      <Icon className="w-6 h-6" />
      <span className="font-medium">{children}</span>
    </Link>
  );
};

const MobileNavLink = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className="flex flex-col items-center justify-center space-y-1 group">
      <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-blue-600 text-white' : 'text-slate-400 group-hover:text-slate-600'}`}>
        <Icon className="w-6 h-6" />
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? 'text-blue-600' : 'text-slate-400'}`}>{label}</span>
    </Link>
  );
};

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('nutripulse_profile');
    if (saved) setProfile(JSON.parse(saved));
  }, [location.pathname]);

  const hasProfile = !!profile;
  const isPremium = profile?.isPlatinum;
  const authRoutes = ['/auth', '/onboarding'];

  if (!hasProfile && !authRoutes.includes(location.pathname)) {
    return <Navigate to="/auth" replace />;
  }

  if (authRoutes.includes(location.pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <nav className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col fixed h-full hidden md:flex">
        <div className="flex items-center space-x-3 mb-10 px-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-200">
            <BoltIcon className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Orang9</h1>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto max-h-[calc(100vh-250px)] custom-scrollbar">
          <SidebarLink to="/" icon={HomeIcon}>Dashboard</SidebarLink>
          <SidebarLink to="/mind-lab" icon={MoonIcon}>Mind Lab</SidebarLink>
          <SidebarLink to="/journal" icon={BookOpenIcon}>Pulse Journal</SidebarLink>
          <SidebarLink to="/recipes" icon={AcademicCapIcon}>AI Kitchen</SidebarLink>
          <SidebarLink to="/subscription" icon={WalletIcon}>Gateway</SidebarLink>
          <SidebarLink to="/community" icon={TrophyIcon}>Community</SidebarLink>
          <SidebarLink to="/planner" icon={CalendarDaysIcon}>Bio-Planner</SidebarLink>
          <SidebarLink to="/live" icon={SparklesIcon}>Live Coach</SidebarLink>
          <SidebarLink to="/log" icon={PlusCircleIcon}>Visual Scanner</SidebarLink>
          <SidebarLink to="/workouts" icon={ChartBarIcon}>Fitness Lab</SidebarLink>
          <SidebarLink to="/progress" icon={PhotoIcon}>Bio-Snapshot</SidebarLink>
          <SidebarLink to="/profile" icon={UserCircleIcon}>My Profile</SidebarLink>
        </div>

        <Link to="/pricing" className="mt-auto p-4 bg-slate-900 rounded-2xl border border-slate-800 group hover:border-blue-500/50 transition-all">
          <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">Orang9 {isPremium ? 'Platinum' : 'Free'}</p>
          <p className="text-xs text-slate-400">{isPremium ? 'Premium activated.' : 'Upgrade to remove all ads.'}</p>
        </Link>
      </nav>

      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] z-[100]">
        <nav className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl rounded-[32px] px-8 py-3 flex justify-between items-center">
          <MobileNavLink to="/" icon={HomeIcon} label="Home" />
          <MobileNavLink to="/mind-lab" icon={MoonIcon} label="Mind" />
          <Link to="/log" className="bg-blue-600 p-4 rounded-full -mt-12 shadow-xl shadow-blue-200 border-4 border-slate-50 relative">
            <PlusCircleIcon className="w-8 h-8 text-white" />
          </Link>
          <MobileNavLink to="/journal" icon={BookOpenIcon} label="Log" />
          <MobileNavLink to="/profile" icon={UserCircleIcon} label="Me" />
        </nav>
      </div>

      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-32 md:pb-8">
        <div className="max-w-6xl mx-auto">
          {!isPremium && <SponsoredBanner />}
          {children}
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <ProtectedLayout>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/mind-lab" element={<MindLab />} />
          <Route path="/journal" element={<PulseJournal />} />
          <Route path="/subscription" element={<SubscriptionGateway />} />
          <Route path="/community" element={<Community />} />
          <Route path="/live" element={<LiveCoach />} />
          <Route path="/log" element={<FoodLogger />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/planner" element={<BioPlanner />} />
          <Route path="/progress" element={<ProgressGallery />} />
        </Routes>
      </ProtectedLayout>
    </HashRouter>
  );
};

export default App;
