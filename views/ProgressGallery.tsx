
import React, { useState, useEffect, useRef } from 'react';
import { analyzeProgressPhoto, analyzeFoodHealth } from '../geminiService';
import { 
  PhotoIcon, 
  PlusIcon, 
  SparklesIcon, 
  XMarkIcon, 
  CalendarIcon, 
  ScaleIcon, 
  BeakerIcon,
  CheckBadgeIcon,
  NoSymbolIcon,
  ArrowRightCircleIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';
import { ProgressSnapshot } from '../types';

type GalleryMode = 'body' | 'food';

const ProgressGallery: React.FC = () => {
  const [snapshots, setSnapshots] = useState<ProgressSnapshot[]>([]);
  const [foodWisdom, setFoodWisdom] = useState<any[]>([]);
  const [mode, setMode] = useState<GalleryMode>('body');
  const [showModal, setShowModal] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [foodResult, setFoodResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [form, setForm] = useState({
    image: '',
    weight: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const savedBody = localStorage.getItem('nutripulse_progress');
    if (savedBody) setSnapshots(JSON.parse(savedBody));
    
    const savedFood = localStorage.getItem('nutripulse_food_wisdom');
    if (savedFood) setFoodWisdom(JSON.parse(savedFood));
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm({ ...form, image: reader.result as string });
    reader.readAsDataURL(file);
  };

  const processSnapshot = async () => {
    if (!form.image) return;
    setIsAnalyzing(true);
    setFoodResult(null);
    const base64 = form.image.split(',')[1];

    try {
      if (mode === 'body') {
        const analysis = await analyzeProgressPhoto(base64, Number(form.weight));
        const newSnapshot: ProgressSnapshot = {
          id: Math.random().toString(36).substr(2, 9),
          date: new Date(form.date).getTime(),
          imageUrl: form.image,
          weight: Number(form.weight),
          aiAnalysis: analysis
        };
        const updated = [newSnapshot, ...snapshots];
        setSnapshots(updated);
        localStorage.setItem('nutripulse_progress', JSON.stringify(updated));
        setShowModal(false);
      } else {
        const healthDiagnostic = await analyzeFoodHealth(base64);
        setFoodResult(healthDiagnostic);
        
        // Save to food wisdom history
        const newWisdom = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now(),
          imageUrl: form.image,
          ...healthDiagnostic
        };
        const updated = [newWisdom, ...foodWisdom];
        setFoodWisdom(updated);
        localStorage.setItem('nutripulse_food_wisdom', JSON.stringify(updated));
      }
    } catch (err) {
      console.error(err);
      alert("AI Intelligence Hub failed to process. Please check connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetForm = () => {
    setForm({ image: '', weight: '', date: new Date().toISOString().split('T')[0] });
    setFoodResult(null);
    setShowModal(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Bio-Intelligence Hub</h2>
          <p className="text-slate-500 mt-1">Advanced visual diagnostics for your body and your fuel.</p>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl">
           <button 
             onClick={() => setMode('body')}
             className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'body' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
           >
             Body Progress
           </button>
           <button 
             onClick={() => setMode('food')}
             className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'food' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
           >
             Food Wisdom
           </button>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-slate-900 text-white px-8 py-4 rounded-3xl font-black text-sm shadow-xl shadow-slate-200 hover:scale-105 transition-all flex items-center gap-3"
        >
          <PlusIcon className="w-6 h-6" /> 
          <span>New {mode === 'body' ? 'Snapshot' : 'Analysis'}</span>
        </button>
      </header>

      {mode === 'body' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {snapshots.length > 0 ? snapshots.map(s => (
            <div key={s.id} className="bg-white rounded-[40px] overflow-hidden border border-slate-100 shadow-sm group hover:shadow-xl transition-all">
              <div className="relative aspect-[3/4] overflow-hidden">
                 <img src={s.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                 <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                    {new Date(s.date).toLocaleDateString()}
                 </div>
                 <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                    {s.weight} kg
                 </div>
              </div>
              <div className="p-8">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                   <SparklesIcon className="w-4 h-4 text-blue-500" /> AI Biological Diagnostic
                 </h4>
                 <p className="text-sm text-slate-600 leading-relaxed italic font-medium">
                   "{s.aiAnalysis}"
                 </p>
              </div>
            </div>
          )) : (
            <div className="col-span-full py-32 text-center border-2 border-dashed border-slate-200 rounded-[40px] text-slate-300">
               <PhotoIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
               <p className="font-medium">No progress snapshots logged.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {foodWisdom.length > 0 ? foodWisdom.map(f => (
            <div key={f.id} className="bg-white rounded-[40px] overflow-hidden border border-slate-100 shadow-sm group hover:shadow-xl transition-all flex flex-col">
              <div className="relative aspect-video overflow-hidden">
                 <img src={f.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                 <div className={`absolute top-4 right-4 w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg border-2 ${
                   f.healthGrade.startsWith('A') ? 'bg-emerald-500 text-white border-emerald-400' : 
                   f.healthGrade.startsWith('B') ? 'bg-blue-500 text-white border-blue-400' :
                   'bg-amber-500 text-white border-amber-400'
                 }`}>
                   {f.healthGrade}
                 </div>
              </div>
              <div className="p-8 space-y-4 flex-1">
                 <div>
                    <h3 className="text-xl font-black text-slate-900 capitalize">{f.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{f.calories} kcal • {f.metabolicImpact}</p>
                 </div>
                 
                 <div className="space-y-3">
                    <p className="text-xs text-slate-500 line-clamp-2 italic font-medium">"{f.recommendation}"</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                       {f.pros.slice(0, 2).map((p: string, i: number) => (
                         <span key={i} className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[8px] font-black uppercase rounded-lg border border-emerald-100">+{p}</span>
                       ))}
                    </div>
                 </div>
              </div>
            </div>
          )) : (
            <div className="col-span-full py-32 text-center border-2 border-dashed border-slate-200 rounded-[40px] text-slate-300">
               <BeakerIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
               <p className="font-medium">Scan your meals to unlock biological wisdom.</p>
            </div>
          )}
        </div>
      )}

      {/* Analysis Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                    {mode === 'body' ? <PhotoIcon className="w-6 h-6 text-white" /> : <BeakerIcon className="w-6 h-6 text-white" />}
                 </div>
                 <h3 className="text-2xl font-black text-slate-900">{mode === 'body' ? 'New Bio-Snapshot' : 'Food Intelligence Scan'}</h3>
              </div>
              <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-full transition-all"><XMarkIcon className="w-6 h-6 text-slate-400" /></button>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                 
                 {/* Left Column: Upload */}
                 <div className="space-y-8">
                    <div 
                      onClick={() => !isAnalyzing && fileInputRef.current?.click()}
                      className={`relative aspect-[3/4] rounded-[40px] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all overflow-hidden group ${form.image ? 'border-none' : ''}`}
                    >
                      {form.image ? (
                        <>
                          <img src={form.image} className="w-full h-full object-cover" />
                          {isAnalyzing && (
                            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                               <div className="w-16 h-1 bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,1)] animate-scanner absolute top-0 left-0"></div>
                               <CpuChipIcon className="w-12 h-12 mb-4 animate-pulse text-blue-400" />
                               <p className="text-xs font-black uppercase tracking-[0.2em] animate-pulse">Neural Decoding...</p>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-center space-y-4">
                          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                             <PhotoIcon className="w-10 h-10 text-slate-300" />
                          </div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select {mode === 'body' ? 'Body Photo' : 'Meal Photo'}</p>
                        </div>
                      )}
                      <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleImageUpload} />
                    </div>

                    {mode === 'body' && !foodResult && (
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Weight</label>
                          <div className="relative">
                            <ScaleIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                            <input 
                              type="number"
                              value={form.weight}
                              onChange={e => setForm({...form, weight: e.target.value})}
                              placeholder="00.0"
                              className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 font-black focus:ring-4 focus:ring-blue-100"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Snapshot Date</label>
                          <div className="relative">
                            <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                            <input 
                              type="date"
                              value={form.date}
                              onChange={e => setForm({...form, date: e.target.value})}
                              className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 font-black focus:ring-4 focus:ring-blue-100"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {!foodResult && (
                      <button 
                        onClick={processSnapshot}
                        disabled={isAnalyzing || !form.image || (mode === 'body' && !form.weight)}
                        className="w-full bg-blue-600 text-white py-6 rounded-[32px] font-black text-xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-4 disabled:opacity-30 active:scale-95"
                      >
                        <SparklesIcon className="w-7 h-7" />
                        <span>Run Diagnostic</span>
                      </button>
                    )}
                 </div>

                 {/* Right Column: Results (AI Wisdom) */}
                 <div className="flex flex-col">
                    {foodResult ? (
                      <div className="bg-slate-900 rounded-[40px] p-8 md:p-10 text-white animate-in zoom-in-95 duration-500 space-y-8 flex-1">
                         <div className="flex justify-between items-start">
                            <div>
                               <h4 className="text-4xl font-black capitalize mb-2">{foodResult.name}</h4>
                               <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Nutritional Grade Analysis</span>
                               </div>
                            </div>
                            <div className="w-20 h-20 bg-blue-600 rounded-[28px] flex flex-col items-center justify-center border-4 border-blue-500/50 shadow-2xl">
                               <span className="text-3xl font-black">{foodResult.healthGrade}</span>
                               <span className="text-[8px] font-black uppercase tracking-widest opacity-60">Status</span>
                            </div>
                         </div>

                         <div className="grid grid-cols-2 gap-6">
                            <div className="bg-white/5 p-5 rounded-3xl border border-white/10">
                               <p className="text-[9px] font-black text-slate-500 uppercase mb-2">Energy Density</p>
                               <p className="text-2xl font-black">{foodResult.calories} <span className="text-xs text-slate-400">kcal</span></p>
                            </div>
                            <div className="bg-white/5 p-5 rounded-3xl border border-white/10">
                               <p className="text-[9px] font-black text-slate-500 uppercase mb-2">Biological Effect</p>
                               <p className="text-sm font-black text-blue-400 uppercase leading-tight">{foodResult.metabolicImpact}</p>
                            </div>
                         </div>

                         <div className="space-y-6">
                            <div className="space-y-3">
                               <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                                  <CheckBadgeIcon className="w-3.5 h-3.5" /> Functional Benefits
                               </p>
                               <div className="flex flex-wrap gap-2">
                                  {foodResult.pros.map((p: string, i: number) => (
                                    <span key={i} className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-xl text-[10px] font-black border border-emerald-500/20">{p}</span>
                                  ))}
                               </div>
                            </div>
                            <div className="space-y-3">
                               <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                                  <NoSymbolIcon className="w-3.5 h-3.5" /> Optimization Warnings
                               </p>
                               <div className="flex flex-wrap gap-2">
                                  {foodResult.cons.map((c: string, i: number) => (
                                    <span key={i} className="px-3 py-1.5 bg-rose-500/10 text-rose-400 rounded-xl text-[10px] font-black border border-rose-500/20">{c}</span>
                                  ))}
                               </div>
                            </div>
                         </div>

                         <div className="pt-8 border-t border-white/5">
                            <div className="bg-blue-600/20 p-6 rounded-3xl border border-blue-500/20">
                               <p className="text-xs font-bold leading-relaxed italic text-blue-100">"Coach Tip: {foodResult.recommendation}"</p>
                            </div>
                            <button 
                              onClick={resetForm}
                              className="w-full mt-8 bg-white text-slate-900 py-5 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
                            >
                               <ArrowRightCircleIcon className="w-5 h-5" /> 
                               Dismiss Diagnostic
                            </button>
                         </div>
                      </div>
                    ) : (
                      <div className="flex-1 border-4 border-dashed border-slate-50 rounded-[40px] flex flex-col items-center justify-center text-slate-300 p-12 text-center">
                         <BeakerIcon className="w-16 h-16 opacity-10 mb-4" />
                         <p className="text-sm font-black uppercase tracking-widest">Waiting for Scan...</p>
                         <p className="text-xs font-medium mt-2 max-w-[200px]">Biological and nutritional data will populate here after decoding.</p>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes scanner {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scanner {
          animation: scanner 3s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default ProgressGallery;
