
import React, { useState, useRef, useEffect } from 'react';
import { analyzeFoodImage, analyzeFoodText } from '../geminiService';
import { 
  CameraIcon, 
  MicrophoneIcon, 
  SparklesIcon, 
  CheckCircleIcon, 
  InformationCircleIcon, 
  PlusIcon, 
  PencilSquareIcon,
  XMarkIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline';
import { FoodLogEntry } from '../types';

const FoodLogger: React.FC = () => {
  const [mode, setMode] = useState<'ai' | 'manual'>('ai');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [success, setSuccess] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Manual Form State
  const [manualEntry, setManualEntry] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    sugar: '',
    sodium: '',
    serving: '1 serving'
  });

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraOpen(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setCameraError("Unable to access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg').split(',')[1];
      
      stopCamera();
      setIsAnalyzing(true);
      setAnalysisResult(null);

      try {
        const result = await analyzeFoodImage(base64);
        setAnalysisResult(result);
      } catch (err) {
        console.error(err);
        alert("AI could not analyze the image. Please try again.");
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        const result = await analyzeFoodImage(base64);
        setAnalysisResult(result);
      } catch (err) {
        console.error(err);
        alert("AI could not analyze the image. Please try again.");
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTextSubmit = async () => {
    if (!textInput.trim()) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const result = await analyzeFoodText(textInput);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      alert("AI could not parse your input.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualEntry.name || !manualEntry.calories) return;

    const entry: FoodLogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      name: manualEntry.name,
      timestamp: Date.now(),
      calories: Number(manualEntry.calories),
      protein: Number(manualEntry.protein) || 0,
      carbs: Number(manualEntry.carbs) || 0,
      fat: Number(manualEntry.fat) || 0,
      fiber: Number(manualEntry.fiber) || 0,
      sugar: Number(manualEntry.sugar) || 0,
      sodium: Number(manualEntry.sodium) || 0,
      serving: manualEntry.serving
    };

    saveToStorage(entry);
  };

  const saveToStorage = (entry: FoodLogEntry) => {
    const existing = JSON.parse(localStorage.getItem('nutripulse_logs') || '[]');
    localStorage.setItem('nutripulse_logs', JSON.stringify([entry, ...existing]));
    
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setAnalysisResult(null);
      setTextInput('');
      setManualEntry({
        name: '', calories: '', protein: '', carbs: '', fat: '', fiber: '', sugar: '', sodium: '', serving: '1 serving'
      });
      if(mode === 'manual') setMode('ai');
    }, 1500);
  };

  const saveLog = () => {
    if (!analysisResult) return;
    
    const newEntry: FoodLogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      name: analysisResult.name,
      timestamp: Date.now(),
      calories: analysisResult.calories,
      protein: analysisResult.protein,
      carbs: analysisResult.carbs,
      fat: analysisResult.fat,
      fiber: analysisResult.fiber,
      sugar: analysisResult.sugar,
      sodium: analysisResult.sodium,
      serving: analysisResult.servingSize,
    };

    saveToStorage(newEntry);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800">Log Nutrition</h2>
          <p className="text-slate-500 mt-2">Use powerful AI or enter details manually.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-2xl w-fit self-start md:self-auto">
          <button 
            onClick={() => setMode('ai')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${mode === 'ai' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
          >
            <SparklesIcon className="w-4 h-4" /> AI Mode
          </button>
          <button 
            onClick={() => setMode('manual')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${mode === 'manual' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
          >
            <PencilSquareIcon className="w-4 h-4" /> Manual
          </button>
        </div>
      </header>

      {mode === 'ai' ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-4">
              <button 
                onClick={startCamera}
                className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl text-white shadow-lg shadow-blue-200 transition-all hover:scale-[1.02] active:scale-[0.98] group flex flex-col items-center justify-center text-center"
              >
                <VideoCameraIcon className="w-12 h-12 mb-4 text-blue-100" />
                <p className="font-black text-lg">Live AI Scan</p>
                <p className="text-blue-100 text-sm opacity-80">Instant meal recognition</p>
              </button>
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-white border-2 border-dashed border-slate-200 p-6 rounded-3xl hover:border-blue-400 hover:bg-blue-50 transition-all group flex items-center justify-center space-x-3"
              >
                <CameraIcon className="w-6 h-6 text-slate-300 group-hover:text-blue-500" />
                <p className="font-bold text-slate-700">Upload Photo</p>
                <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleImageUpload} />
              </button>
            </div>

            <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-slate-800">
                  <MicrophoneIcon className="w-6 h-6 text-blue-500" />
                  <h3 className="font-bold">Describe Meal</h3>
                </div>
                <textarea 
                  placeholder="e.g., 'A bowl of oats with 5 almonds, half a banana, and a scoop of protein powder'"
                  className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-blue-200 h-24 resize-none"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                />
              </div>
              <button 
                onClick={handleTextSubmit}
                disabled={isAnalyzing || !textInput}
                className="w-full bg-slate-900 text-white py-3 rounded-2xl font-bold text-sm hover:bg-slate-800 disabled:opacity-50 transition-all"
              >
                {isAnalyzing ? 'Analyzing...' : 'Parse with AI'}
              </button>
            </div>
          </div>

          {/* Camera Viewfinder Overlay */}
          {isCameraOpen && (
            <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-4">
              <div className="relative w-full max-w-lg aspect-square bg-slate-800 rounded-3xl overflow-hidden shadow-2xl border-2 border-blue-500/30">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                
                {/* Scanner Animation Effect */}
                <div className="absolute inset-x-0 h-1 bg-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-scanner z-10"></div>
                
                <div className="absolute inset-0 border-[40px] border-black/20 pointer-events-none"></div>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-64 h-64 border-2 border-white/40 rounded-3xl"></div>
                </div>

                <button 
                  onClick={stopCamera}
                  className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-all backdrop-blur-md"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              
              <div className="mt-8 flex flex-col items-center gap-4">
                <p className="text-white font-bold text-lg">Align meal in the frame</p>
                <button 
                  onClick={capturePhoto}
                  className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-8 border-white/20 hover:scale-105 active:scale-95 transition-all shadow-xl"
                >
                  <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center">
                    <SparklesIcon className="w-8 h-8 text-white" />
                  </div>
                </button>
                <p className="text-blue-400 text-sm font-medium">Scanning for nutrients...</p>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}

          {isAnalyzing && (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm animate-pulse">
              <SparklesIcon className="w-12 h-12 mx-auto text-blue-400 mb-4" />
              <h3 className="text-xl font-bold text-slate-800">Calculating Nutrients...</h3>
              <p className="text-slate-500 mt-2">Cross-referencing global nutrition databases.</p>
            </div>
          )}

          {analysisResult && (
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg animate-in zoom-in-95 duration-300">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest rounded mb-2">
                    AI Match Found
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 capitalize">{analysisResult.name}</h3>
                  <p className="text-slate-400 text-sm italic">{analysisResult.servingSize}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black text-blue-600">{analysisResult.calories}</p>
                  <p className="text-slate-400 font-bold text-xs uppercase">Calories</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <MacroCard label="Protein" value={analysisResult.protein} color="bg-rose-50" textColor="text-rose-700" borderColor="border-rose-100" />
                <MacroCard label="Carbs" value={analysisResult.carbs} color="bg-amber-50" textColor="text-amber-700" borderColor="border-amber-100" />
                <MacroCard label="Fat" value={analysisResult.fat} color="bg-emerald-50" textColor="text-emerald-700" borderColor="border-emerald-100" />
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 mb-8">
                <div className="flex items-center space-x-2 mb-4">
                  <InformationCircleIcon className="w-5 h-5 text-slate-400" />
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Micronutrient Breakdown</h4>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <MicroStat label="Fiber" value={`${analysisResult.fiber}g`} />
                  <MicroStat label="Sugar" value={`${analysisResult.sugar}g`} />
                  <MicroStat label="Sodium" value={`${analysisResult.sodium}mg`} />
                </div>
              </div>

              <button 
                onClick={saveLog}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center space-x-2"
              >
                {success ? (
                  <><CheckCircleIcon className="w-6 h-6" /> <span>Logged!</span></>
                ) : (
                  <span>Add to Diary</span>
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleManualSave} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase">Food Name</label>
              <input 
                type="text" required
                value={manualEntry.name}
                onChange={e => setManualEntry({...manualEntry, name: e.target.value})}
                placeholder="e.g. Grandma's Apple Pie"
                className="w-full bg-slate-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase">Calories</label>
              <input 
                type="number" required
                value={manualEntry.calories}
                onChange={e => setManualEntry({...manualEntry, calories: e.target.value})}
                placeholder="0"
                className="w-full bg-slate-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <ManualInput label="Protein (g)" val={manualEntry.protein} set={v => setManualEntry({...manualEntry, protein: v})} />
            <ManualInput label="Carbs (g)" val={manualEntry.carbs} set={v => setManualEntry({...manualEntry, carbs: v})} />
            <ManualInput label="Fat (g)" val={manualEntry.fat} set={v => setManualEntry({...manualEntry, fat: v})} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <ManualInput label="Fiber (g)" val={manualEntry.fiber} set={v => setManualEntry({...manualEntry, fiber: v})} />
            <ManualInput label="Sugar (g)" val={manualEntry.sugar} set={v => setManualEntry({...manualEntry, sugar: v})} />
            <ManualInput label="Sodium (mg)" val={manualEntry.sodium} set={v => setManualEntry({...manualEntry, sodium: v})} />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400 uppercase">Serving Size</label>
            <input 
              type="text"
              value={manualEntry.serving}
              onChange={e => setManualEntry({...manualEntry, serving: e.target.value})}
              placeholder="e.g. 1 slice, 100g"
              className="w-full bg-slate-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center space-x-2"
          >
            {success ? (
              <><CheckCircleIcon className="w-6 h-6" /> <span>Saved Successfully</span></>
            ) : (
              <><PlusIcon className="w-6 h-6" /> <span>Save Manual Log</span></>
            )}
          </button>
        </form>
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

const ManualInput = ({ label, val, set }: any) => (
  <div className="space-y-2">
    <label className="block text-[10px] font-bold text-slate-400 uppercase">{label}</label>
    <input 
      type="number" 
      value={val}
      onChange={e => set(e.target.value)}
      placeholder="0"
      className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-200"
    />
  </div>
);

const MacroCard = ({ label, value, color, textColor, borderColor }: any) => (
  <div className={`p-4 ${color} rounded-2xl border ${borderColor} text-center`}>
    <p className={`text-lg font-black ${textColor}`}>{value}g</p>
    <p className={`text-[10px] font-bold opacity-60 uppercase`}>{label}</p>
  </div>
);

const MicroStat = ({ label, value }: any) => (
  <div className="flex flex-col">
    <span className="text-sm font-black text-slate-700">{value}</span>
    <span className="text-[10px] font-bold text-slate-400 uppercase">{label}</span>
  </div>
);

export default FoodLogger;
