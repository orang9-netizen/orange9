
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ShieldCheckIcon, 
  LockClosedIcon, 
  CreditCardIcon, 
  SparklesIcon, 
  CheckCircleIcon,
  ArrowLeftIcon,
  FingerPrintIcon,
  GlobeAltIcon,
  ShieldExclamationIcon,
  BoltIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/solid';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedPlan = location.state?.plan || { name: 'Platinum AI', price: '$14.99', tier: 'platinum', period: 'monthly' };

  const [step, setStep] = useState<'method' | 'processing' | 'success'>('method');
  const [loadingStep, setLoadingStep] = useState(0);
  const [activeProvider, setActiveProvider] = useState<string>('Neural Protocol');
  const [cardData, setCardData] = useState({ number: '', expiry: '', cvc: '', name: '' });

  const getProcessingStates = (provider: string) => [
    `Initializing secure ${provider} tunnel...`,
    "Validating biological signature...",
    "Authorizing with bank network...",
    `Finalizing ${selectedPlan.name} setup...`
  ];

  const handlePay = (provider: string = 'Stripe Secure') => {
    setActiveProvider(provider);
    setStep('processing');
  };

  useEffect(() => {
    if (step === 'processing') {
      const states = getProcessingStates(activeProvider);
      const interval = setInterval(() => {
        setLoadingStep(prev => {
          if (prev >= states.length - 1) {
            clearInterval(interval);
            setTimeout(completeCheckout, 1000);
            return prev;
          }
          return prev + 1;
        });
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [step, activeProvider]);

  const completeCheckout = () => {
    const saved = localStorage.getItem('nutripulse_profile');
    if (saved) {
      const profile = JSON.parse(saved);
      profile.isPlatinum = true;
      profile.tier = selectedPlan.tier;
      profile.billingPeriod = selectedPlan.period;
      localStorage.setItem('nutripulse_profile', JSON.stringify(profile));
    }
    setStep('success');
    setTimeout(() => {
      navigate('/');
    }, 3000);
  };

  const getPeriodLabel = (period: string) => {
    if (period === 'monthly') return 'Monthly Cycle';
    if (period === 'quarterly') return '3 Month Cycle';
    if (period === 'biannual') return '6 Month Cycle';
    if (period === 'yearly') return 'Yearly Cycle';
    return 'Subscription Cycle';
  };

  if (step === 'success') {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center animate-in zoom-in-95 duration-500 text-center px-4">
        <div className="relative">
          <div className="w-32 h-32 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-8 relative z-10">
            <CheckCircleIcon className="w-20 h-20" />
          </div>
          <div className="absolute inset-0 bg-emerald-400/20 rounded-full animate-ping"></div>
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-2">Ecosystem Activated</h2>
        <p className="text-slate-500 mb-10 max-w-sm">Your {selectedPlan.name} link is now live via {activeProvider}.</p>
        
        <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100 w-full max-w-sm space-y-3">
           <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Transaction ID</span>
              <span className="text-slate-900">#NP-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
           </div>
           <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Tier Status</span>
              <span className="text-emerald-600 uppercase font-black">{selectedPlan.name}</span>
           </div>
           <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
              <span>Billing Period</span>
              <span className="text-slate-900 uppercase font-black">{selectedPlan.period}</span>
           </div>
        </div>
      </div>
    );
  }

  if (step === 'processing') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center animate-in fade-in duration-500 text-center">
        <div className="w-24 h-24 relative mb-8">
           <div className="absolute inset-0 border-8 border-slate-100 rounded-full"></div>
           <div className="absolute inset-0 border-8 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
           <div className="absolute inset-0 flex items-center justify-center">
              <LockClosedIcon className="w-8 h-8 text-blue-600" />
           </div>
        </div>
        <h3 className="text-2xl font-black text-slate-900 mb-2">Securely Processing</h3>
        <p className="text-blue-600 font-bold animate-pulse text-sm uppercase tracking-widest">
           {getProcessingStates(activeProvider)[loadingStep]}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 animate-in slide-in-from-bottom-8 duration-700">
      <div className="flex items-center gap-4 mb-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeftIcon className="w-6 h-6 text-slate-400" />
        </button>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Final Step</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Order Details */}
        <div className="lg:col-span-4 space-y-8 order-2 lg:order-1">
          <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm space-y-8">
            <h3 className="text-xl font-black text-slate-900">Plan Summary</h3>
            
            <div className="p-6 bg-slate-900 rounded-3xl text-white relative overflow-hidden group">
               <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-blue-600/20 rounded-full blur-2xl group-hover:bg-blue-600/40 transition-colors"></div>
               <div className="relative z-10 flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <SparklesIcon className="w-4 h-4 text-blue-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Orang9 {selectedPlan.name}</span>
                    </div>
                    <p className="text-lg font-black">{selectedPlan.name}</p>
                    <p className="text-xs text-slate-400 mt-1">Full Neural Access</p>
                  </div>
                  <p className="text-xl font-black">{selectedPlan.price}</p>
               </div>
            </div>

            <div className="space-y-4 pt-4">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-slate-400">Subscription Period</span>
                <span className="text-slate-900 font-bold">{getPeriodLabel(selectedPlan.period)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium">
                <span className="text-slate-400">Activation Speed</span>
                <span className="text-slate-900">Instant</span>
              </div>
              <div className="pt-4 border-t border-slate-50 flex justify-between items-baseline">
                <span className="text-lg font-black text-slate-900">Due Today</span>
                <span className="text-2xl font-black text-blue-600">{selectedPlan.price}</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-[32px] p-8 border border-blue-100 space-y-6">
             <div className="flex items-center gap-3">
                <ShieldCheckIcon className="w-8 h-8 text-blue-600" />
                <h4 className="font-black text-blue-900 text-sm uppercase tracking-wider">Secure Protocol</h4>
             </div>
             <p className="text-xs text-blue-700 leading-relaxed font-medium">
                Your transaction is protected by RSA-4096 and biological handshake protocols.
             </p>
          </div>
        </div>

        {/* Payment Logic */}
        <div className="lg:col-span-8 order-1 lg:order-2">
          <div className="bg-white rounded-[40px] p-8 lg:p-12 border border-slate-100 shadow-sm space-y-10">
            
            {/* Express Pay */}
            <div className="space-y-6">
              <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                 Express Bio-Auth
                 <span className="bg-emerald-100 text-emerald-700 text-[8px] px-2 py-0.5 rounded-full uppercase tracking-widest font-black">Fast-Track</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <ExpressButton 
                  icon="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg" 
                  label="Apple Pay"
                  onClick={() => handlePay('Apple Pay')} 
                />
                <ExpressButton 
                  icon="https://upload.wikimedia.org/wikipedia/commons/c/c7/Google_Pay_Logo_%282020%29.svg" 
                  label="Google Pay"
                  onClick={() => handlePay('G-Pay')} 
                />
                <ExpressButton 
                  icon="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" 
                  label="PayPal"
                  onClick={() => handlePay('PayPal')} 
                />
                <ExpressButton 
                  icon="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" 
                  label="Stripe Link"
                  onClick={() => handlePay('Stripe Link')} 
                />
              </div>
            </div>

            <div className="relative flex items-center justify-center py-4">
               <div className="absolute inset-x-0 h-px bg-slate-100"></div>
               <span className="relative z-10 bg-white px-6 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">or card entry</span>
            </div>

            {/* Credit Card Form */}
            <form onSubmit={(e) => { e.preventDefault(); handlePay('Stripe Secure'); }} className="space-y-8">
              <div className="flex justify-between items-center mb-2">
                 <h3 className="text-xl font-black text-slate-900">Payment Protocol</h3>
                 <div className="flex items-center gap-1 opacity-40">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Secured via</span>
                    <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" className="h-3" alt="Stripe" />
                 </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Cardholder Full Name</label>
                  <div className="relative">
                    <GlobeAltIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input 
                      type="text" required
                      placeholder="NAME ON CARD"
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 font-bold focus:ring-2 focus:ring-blue-200 uppercase placeholder:text-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Card Number</label>
                  <div className="relative">
                    <CreditCardIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input 
                      type="text" required
                      placeholder="0000 0000 0000 0000"
                      value={cardData.number}
                      onChange={e => setCardData({...cardData, number: e.target.value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim()})}
                      maxLength={19}
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 font-bold focus:ring-2 focus:ring-blue-200 placeholder:text-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="space-y-3 md:col-span-2">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Expiry Date</label>
                  <input 
                    type="text" required
                    placeholder="MM / YY"
                    value={cardData.expiry}
                    onChange={e => setCardData({...cardData, expiry: e.target.value.replace(/\W/gi, '').replace(/(.{2})/, '$1 / ').trim()})}
                    maxLength={7}
                    className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-200 text-center placeholder:text-slate-200"
                  />
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest flex justify-between items-center">
                    CVC
                    <FingerPrintIcon className="w-3 h-3 text-slate-300" />
                  </label>
                  <input 
                    type="text" required
                    placeholder="000"
                    maxLength={4}
                    className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-200 text-center placeholder:text-slate-200"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-slate-900 text-white py-6 rounded-[28px] font-black text-xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 active:scale-95"
              >
                Pay & Activate {selectedPlan.name}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

const ExpressButton = ({ icon, label, onClick }: { icon: string, label: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center justify-center hover:bg-white hover:shadow-lg hover:border-blue-100 transition-all active:scale-95 group"
    title={label}
  >
    <img src={icon} className="h-6 object-contain grayscale group-hover:grayscale-0 transition-all" alt={label} />
  </button>
);

export default Checkout;
