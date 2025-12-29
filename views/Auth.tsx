
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BoltIcon, 
  ArrowRightIcon, 
  EnvelopeIcon, 
  LockClosedIcon,
  SparklesIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

const Auth: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'landing' | 'signin' | 'signup'>('landing');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authProvider, setAuthProvider] = useState<string | null>(null);

  const simulateAuth = (provider: string) => {
    setAuthProvider(provider);
    setIsAuthenticating(true);
    
    // Simulate neural authentication handshake
    setTimeout(() => {
      const hasProfile = !!localStorage.getItem('nutripulse_profile');
      if (hasProfile) {
        navigate('/');
      } else {
        navigate('/onboarding');
      }
      setIsAuthenticating(false);
      setAuthProvider(null);
    }, 1500);
  };

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    simulateAuth('Orang9 ID');
  };

  if (isAuthenticating) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="w-24 h-24 relative mb-8">
           <div className="absolute inset-0 border-8 border-slate-100 rounded-full"></div>
           <div className="absolute inset-0 border-8 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
           <div className="absolute inset-0 flex items-center justify-center">
              <BoltIcon className="w-8 h-8 text-blue-600" />
           </div>
        </div>
        <h3 className="text-xl font-black text-slate-900 mb-2">Authenticating via {authProvider}</h3>
        <p className="text-blue-600 font-bold animate-pulse text-[10px] uppercase tracking-[0.2em]">
           Establishing Secure Biological Link...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-100 rounded-full blur-[120px] opacity-40 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-100 rounded-full blur-[120px] opacity-40 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white/70 backdrop-blur-2xl rounded-[48px] p-8 md:p-12 border border-white shadow-2xl shadow-blue-100/50">
          
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-200 mb-6 group cursor-pointer" onClick={() => setMode('landing')}>
              <BoltIcon className="text-white w-10 h-10 group-hover:scale-110 transition-transform" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Orang9</h1>
            <p className="text-slate-500 font-medium mt-2 leading-relaxed">
              {mode === 'landing' ? 'Your biological ecosystem starts here.' : 
               mode === 'signin' ? 'Welcome back to your bio-interface.' : 
               'Begin your metabolic transformation.'}
            </p>
          </div>

          <div className="space-y-4">
            {mode === 'landing' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <button 
                  onClick={() => setMode('signup')}
                  className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-black text-lg hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 group"
                >
                  <span>Create Orang9 Account</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>

                <div className="relative flex items-center justify-center py-2">
                   <div className="absolute inset-x-0 h-px bg-slate-100"></div>
                   <span className="relative z-10 bg-white/70 px-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">or continue with</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <OAuthButton icon="google" onClick={() => simulateAuth('Google')} />
                  <OAuthButton icon="apple" onClick={() => simulateAuth('Apple')} />
                  <OAuthButton icon="facebook" onClick={() => simulateAuth('Facebook')} />
                </div>

                <button 
                  onClick={() => setMode('signin')}
                  className="w-full text-slate-400 py-4 font-black text-[10px] uppercase tracking-[0.2em] hover:text-slate-900 transition-colors"
                >
                  Already have an account? <span className="text-blue-600 ml-1">Sign In</span>
                </button>
              </div>
            )}

            {(mode === 'signin' || mode === 'signup') && (
              <form onSubmit={handleEmailAuth} className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="space-y-3">
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input 
                      type="email" 
                      required
                      placeholder="Email Address"
                      className="w-full bg-slate-50 border-none rounded-[20px] p-4 pl-12 font-bold focus:ring-4 focus:ring-blue-100 transition-all text-slate-800"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <LockClosedIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input 
                      type="password" 
                      required
                      placeholder="Password"
                      className="w-full bg-slate-50 border-none rounded-[20px] p-4 pl-12 font-bold focus:ring-4 focus:ring-blue-100 transition-all text-slate-800"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
                >
                  {mode === 'signin' ? 'Sign In' : 'Create Account'}
                </button>

                <div className="relative flex items-center justify-center py-2">
                   <div className="absolute inset-x-0 h-px bg-slate-100"></div>
                   <span className="relative z-10 bg-white/70 px-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">Neural OAuth</span>
                </div>

                <div className="flex gap-3">
                  <OAuthButton icon="google" onClick={() => simulateAuth('Google')} />
                  <OAuthButton icon="apple" onClick={() => simulateAuth('Apple')} />
                  <OAuthButton icon="facebook" onClick={() => simulateAuth('Facebook')} />
                </div>

                <div className="flex flex-col items-center gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                    className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors"
                  >
                    {mode === 'signin' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setMode('landing')}
                    className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
                  >
                    Back to Activation
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="pt-8 flex flex-col items-center gap-4 border-t border-slate-100 mt-8">
            <div className="flex items-center gap-2 opacity-50">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-500" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secure Pulse Protocol Active</p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] space-y-2">
          <p>© 2024 ORANG9 BIO-DYNAMICS</p>
          <p>PROTECTED BY PULSEGATE™ QUANTUM ENCRYPTION</p>
        </div>
      </div>
    </div>
  );
};

const OAuthButton = ({ icon, onClick }: { icon: 'google' | 'apple' | 'facebook', onClick: () => void }) => {
  const icons = {
    google: "https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png",
    apple: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
    facebook: "https://upload.wikimedia.org/wikipedia/commons/b/b8/2021_Facebook_icon.svg"
  };

  return (
    <button 
      onClick={onClick}
      className={`flex-1 h-16 bg-white border border-slate-100 rounded-[20px] flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm active:scale-95 group`}
    >
      <img 
        src={icons[icon]} 
        className={`w-6 h-6 object-contain group-hover:scale-110 transition-transform ${icon === 'apple' ? '' : ''}`} 
        alt={icon} 
      />
    </button>
  );
};

export default Auth;
