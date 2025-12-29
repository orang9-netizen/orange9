
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckIcon, 
  SparklesIcon, 
  BoltIcon, 
  ShieldCheckIcon,
  NoSymbolIcon,
  VideoCameraIcon,
  ChatBubbleBottomCenterTextIcon
} from '@heroicons/react/24/solid';

type BillingCycle = 'monthly' | 'yearly';

const Pricing: React.FC = () => {
  const navigate = useNavigate();
  const [cycle, setCycle] = useState<BillingCycle>('monthly');

  const plans = [
    {
      name: 'Free Core',
      price: '0',
      desc: 'Ad-supported metabolic tracking.',
      features: [
        'Standard Food Logging',
        '3 AI Visual Scans / Day',
        'Includes Sponsored Content',
        'Basic Progress Tracking'
      ],
      cta: 'Current Plan',
      tier: 'core',
      disabled: true,
      highlight: false
    },
    {
      name: 'Orang9 Premium',
      price: cycle === 'monthly' ? '1,000' : '4,000',
      desc: 'Complete ad-free biological intelligence.',
      features: [
        'Zero Ads (Ad-Free Experience)',
        'Unlimited AI Visual Scans',
        '24/7 Live Voice Coach',
        'Advanced Metabolic Reports',
        'Full Neural Focus Protocols',
        'Priority AI Kitchen Access'
      ],
      cta: 'Upgrade to Ad-Free',
      highlight: true,
      tier: 'premium',
      disabled: false
    }
  ];

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mb-12 space-y-4">
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Remove the Noise</h2>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">Upgrade to Orang9 Premium for a distraction-free biological experience.</p>
        
        <div className="flex justify-center pt-4">
          <div className="bg-slate-100 p-1.5 rounded-[24px] flex gap-1 border border-slate-200 shadow-inner">
            <button
              onClick={() => setCycle('monthly')}
              className={`px-8 py-2.5 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all ${cycle === 'monthly' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400'}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setCycle('yearly')}
              className={`px-8 py-2.5 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all relative ${cycle === 'yearly' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400'}`}
            >
              Yearly
              <span className="absolute -top-3 -right-2 bg-emerald-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black animate-bounce">SAVE 66%</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <div 
            key={plan.name} 
            className={`relative rounded-[40px] p-10 flex flex-col transition-all duration-500 ${
              plan.highlight 
                ? 'bg-slate-900 text-white shadow-2xl shadow-blue-500/20 ring-4 ring-blue-500/30' 
                : 'bg-white text-slate-900 border border-slate-100'
            }`}
          >
            <div className="mb-8">
              <h3 className="text-2xl font-black mb-4">{plan.name}</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black">{plan.price}</span>
                <span className="text-sm font-bold text-slate-400">/{cycle === 'monthly' ? 'mo' : 'yr'}</span>
              </div>
              <p className={`mt-4 text-sm font-medium ${plan.highlight ? 'text-slate-400' : 'text-slate-500'}`}>{plan.desc}</p>
            </div>

            <ul className="space-y-4 mb-10 flex-1">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  {feature.includes('Ads') ? (
                    <div className="shrink-0 w-5 h-5 bg-rose-500/20 rounded-full flex items-center justify-center">
                       <NoSymbolIcon className="w-3 h-3 text-rose-500" />
                    </div>
                  ) : (
                    <div className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${plan.highlight ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-100 text-slate-600'}`}>
                      <CheckIcon className="w-3 h-3" />
                    </div>
                  )}
                  <span className="text-sm font-semibold">{feature}</span>
                </li>
              ))}
            </ul>

            <button 
              onClick={() => !plan.disabled && navigate('/checkout', { state: { plan: { ...plan, price: `${plan.price}`, period: cycle } } })}
              disabled={plan.disabled}
              className={`w-full py-5 rounded-[24px] font-black text-sm transition-all shadow-xl ${
                plan.highlight 
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20' 
                  : 'bg-slate-100 text-slate-400 cursor-default shadow-none'
              }`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-20 text-center space-y-4">
         <div className="flex justify-center gap-8 opacity-40">
            <VideoCameraIcon className="w-8 h-8" />
            <SparklesIcon className="w-8 h-8" />
            <ChatBubbleBottomCenterTextIcon className="w-8 h-8" />
         </div>
         <p className="text-slate-400 text-xs font-medium max-w-xl mx-auto leading-relaxed">
           Premium users experience 100% ad-free navigation across all biological nodes.
         </p>
      </div>
    </div>
  );
};

export default Pricing;
