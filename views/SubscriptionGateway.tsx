
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  WalletIcon, 
  CreditCardIcon, 
  CheckBadgeIcon, 
  ArrowPathIcon, 
  ShieldCheckIcon,
  ArrowRightIcon,
  BanknotesIcon,
  DocumentTextIcon,
  CircleStackIcon,
  BoltIcon,
  CpuChipIcon,
  SparklesIcon,
  BeakerIcon,
  TrophyIcon,
  GlobeAltIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';
import { UserProfile } from '../types';

const TIER_METADATA: Record<string, any> = {
  core: { name: 'Orang9 Core', price: '$0.00', scans: 3, sessions: 0, predictions: 5, color: 'slate' },
  essential: { name: 'Orang9 Essential', price: '$4.99', scans: 10, sessions: 2, predictions: 20, color: 'blue' },
  platinum: { name: 'Orang9 Platinum', price: '$14.99', scans: 9999, sessions: 9999, predictions: 9999, color: 'indigo' },
  pro: { name: 'Orang9 Pro', price: '$29.99', scans: 9999, sessions: 9999, predictions: 9999, color: 'emerald' },
  elite: { name: 'Orang9 Elite', price: '$49.99', scans: 9999, sessions: 9999, predictions: 9999, color: 'amber' },
  nexus: { name: 'Neural Nexus', price: '$99.99', scans: 9999, sessions: 9999, predictions: 9999, color: 'rose' },
};

const SubscriptionGateway: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('nutripulse_profile');
    if (saved) setProfile(JSON.parse(saved));
  }, []);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  if (!profile) return null;

  const currentTier = (profile as any).tier || (profile.isPlatinum ? 'platinum' : 'core');
  const billingPeriod = (profile as any).billingPeriod || 'monthly';
  const meta = TIER_METADATA[currentTier] || TIER_METADATA.core;

  const getRenewalText = () => {
    if (billingPeriod === 'quarterly') return 'Next 3-Mo Cycle';
    if (billingPeriod === 'biannual') return 'Next 6-Mo Cycle';
    if (billingPeriod === 'yearly') return 'Next Annual Cycle';
    return 'Next Monthly Cycle';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Ecosystem Gateway</h2>
          <p className="text-slate-500">Managing your biological neural-links and protocol fees.</p>
        </div>
        <button 
          onClick={handleSync}
          disabled={isSyncing}
          className="bg-white border border-slate-100 p-3 rounded-2xl flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all shadow-sm"
        >
          <ArrowPathIcon className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>Sync Neural Node</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Active Status & Tier */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-slate-900 rounded-[40px] p-8 md:p-12 text-white relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-64 h-64 opacity-20 rounded-full blur-[100px] -mr-32 -mt-32 bg-${meta.color}-500`}></div>
            
            <div className="relative z-10 flex flex-col md:flex-row justify-between gap-12">
              <div className="space-y-8 flex-1">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]"></div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Secure Protocol Active</span>
                  </div>
                  <h3 className="text-4xl font-black">{meta.name}</h3>
                  <div className="inline-block mt-2 px-3 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-blue-400">
                    {billingPeriod} Cycle
                  </div>
                  <p className="text-slate-400 mt-4 font-medium max-w-sm">
                    Your active biological compute tier optimized for {meta.name.split(' ').pop()}.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-8 pt-4 border-t border-white/5">
                   <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Billing Hub</p>
                      <div className="flex items-center gap-2">
                         <span className="font-black">Stripe Bio-Connect</span>
                         <ShieldCheckIcon className="w-4 h-4 text-blue-400" />
                      </div>
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{getRenewalText()}</p>
                      <span className="font-black">Feb 24, 2025</span>
                   </div>
                </div>
              </div>

              <div className="md:w-64 bg-white/5 backdrop-blur-lg rounded-[32px] p-8 border border-white/10 flex flex-col justify-between items-center text-center">
                 <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center shadow-xl shadow-indigo-500/20 mb-4">
                    <TierIcon tier={currentTier} />
                 </div>
                 <div>
                    <p className="text-2xl font-black">{meta.price}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Base Monthly Rate</p>
                 </div>
                 <Link to="/pricing" className="mt-6 w-full bg-white/10 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all text-white">Modify Cycle</Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center">
                      <CreditCardIcon className="w-6 h-6 text-blue-600" />
                   </div>
                   <h4 className="font-black text-slate-900 uppercase text-sm">Payment Links</h4>
                </div>
                
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center group cursor-pointer hover:bg-white hover:shadow-md transition-all">
                   <div className="flex items-center gap-4">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" className="h-4" alt="Stripe" />
                      <div>
                         <p className="text-xs font-black text-slate-900">Visa •••• 4242</p>
                         <p className="text-[9px] font-bold text-slate-400 uppercase">Primary Protocol</p>
                      </div>
                   </div>
                </div>

                <button className="w-full py-4 border-2 border-dashed border-slate-100 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-blue-200 hover:text-blue-600 transition-all">
                   Attach New Bio-Link
                </button>
             </div>

             <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-indigo-50 rounded-2xl flex items-center justify-center">
                      <CircleStackIcon className="w-6 h-6 text-indigo-600" />
                   </div>
                   <h4 className="font-black text-slate-900 uppercase text-sm">Compute Usage</h4>
                </div>
                
                <div className="space-y-4">
                   <UsageBar label="Neural Food Scans" used={2} total={meta.scans} unit="scans" isUnlimited={meta.scans > 1000} />
                   <UsageBar label="Coach Voice Sync" used={0} total={meta.sessions} unit="mins" isUnlimited={meta.sessions > 1000} />
                   <UsageBar label="Metabolic Logic Runs" used={14} total={meta.predictions} unit="runs" isUnlimited={meta.predictions > 1000} />
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar - History & Invoices */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm h-full">
              <div className="flex items-center gap-3 mb-8">
                 <div className="w-10 h-10 bg-emerald-50 rounded-2xl flex items-center justify-center">
                    <DocumentTextIcon className="w-6 h-6 text-emerald-600" />
                 </div>
                 <h4 className="font-black text-slate-900 uppercase text-sm">Protocol History</h4>
              </div>

              <div className="space-y-4">
                 <InvoiceEntry date="Current Cycle" amount={meta.price} status="Pending" />
                 <InvoiceEntry date="Prev Cycle" amount={meta.price} status="Paid" />
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

const UsageBar = ({ label, used, total, unit, isUnlimited }: any) => {
  const pct = isUnlimited ? 100 : Math.min(100, (used / total) * 100);
  return (
    <div className="space-y-1.5">
       <div className="flex justify-between items-end text-[10px] font-black uppercase tracking-widest">
          <span className="text-slate-400">{label}</span>
          <span className="text-slate-900">{used} / {isUnlimited ? '∞' : total} {unit}</span>
       </div>
       <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full transition-all duration-1000 bg-indigo-600`} style={{ width: `${pct}%` }}></div>
       </div>
    </div>
  );
};

const InvoiceEntry = ({ date, amount, status }: { date: string, amount: string, status: string }) => (
  <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 transition-all cursor-pointer group">
     <div>
        <p className="text-xs font-black text-slate-900">{date}</p>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{status}</p>
     </div>
     <div className="text-right">
        <p className="text-sm font-black text-slate-900">{amount}</p>
        <DocumentTextIcon className="w-3 h-3 text-slate-300 ml-auto mt-1 group-hover:text-blue-600 transition-colors" />
     </div>
  </div>
);

const TierIcon = ({ tier }: { tier: string }) => {
  const icons: Record<string, any> = {
    core: <GlobeAltIcon className="w-10 h-10 text-white" />,
    essential: <BoltIcon className="w-10 h-10 text-white" />,
    platinum: <SparklesIcon className="w-10 h-10 text-white" />,
    pro: <BeakerIcon className="w-10 h-10 text-white" />,
    elite: <TrophyIcon className="w-10 h-10 text-white" />,
    nexus: <CpuChipIcon className="w-10 h-10 text-white" />
  };
  return icons[tier] || icons.core;
};

export default SubscriptionGateway;
