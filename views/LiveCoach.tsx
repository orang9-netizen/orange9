
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { MicrophoneIcon, XMarkIcon, SparklesIcon, SpeakerWaveIcon } from '@heroicons/react/24/outline';

// Manual audio encoding function as per guidelines
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Manual audio decoding function as per guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Manual audio decoding into AudioBuffer as per guidelines
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const LiveCoach: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [orbSize, setOrbSize] = useState(1);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef(0);

  const startSession = async () => {
    try {
      setError(null);
      setIsActive(true);
      
      // Creating GoogleGenAI instance right before use to ensure updated API key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              
              // Encoding and sending audio input using sessionPromise to avoid race conditions
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };

              sessionPromise.then(s => s.sendRealtimeInput({ 
                media: pcmBlob 
              }));
              
              // Visualization logic
              const volume = inputData.reduce((a, b) => a + Math.abs(b), 0) / inputData.length;
              setOrbSize(1 + volume * 5);
            };
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              const base64 = msg.serverContent.modelTurn.parts[0].inlineData.data;
              
              // Decoding audio stream using manual implementation for PCM data
              const audioBuffer = await decodeAudioData(
                decode(base64),
                outputCtx,
                24000,
                1,
              );
              
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              
              // Scheduling audio playback for smooth, gapless experience
              const startTime = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              source.start(startTime);
              nextStartTimeRef.current = startTime + audioBuffer.duration;
            }

            const interrupted = msg.serverContent?.interrupted;
            if (interrupted) {
              nextStartTimeRef.current = 0;
            }

            if (msg.serverContent?.outputTranscription) {
              setTranscription(prev => [...prev.slice(-4), msg.serverContent!.outputTranscription!.text]);
            }
          },
          onerror: (e) => {
            console.error('Gemini Live error:', e);
            setError("Connection error occurred.");
            stopSession();
          },
          onclose: () => {
            console.log('Gemini Live closed');
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: 'You are the Orang9 AI Coach. You are high-energy, empathetic, and scientifically rigorous. You help users log food, manage stress, and optimize their daily habits via voice. Keep responses concise and human-like.',
          outputAudioTranscription: {}
        }
      });
      sessionRef.current = sessionPromise;

    } catch (err) {
      console.error(err);
      setError("Microphone access or connection failed.");
      setIsActive(false);
    }
  };

  const stopSession = () => {
    setIsActive(false);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setTranscription([]);
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-12 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Orang9 Live Coach</h2>
        <p className="text-slate-500 max-w-md mx-auto">Real-time biological guidance. Just speak naturally to log food, ask for advice, or get motivated.</p>
      </div>

      <div className="relative group">
        {/* Animated Orb Visualization */}
        <div className={`w-64 h-64 rounded-full transition-all duration-200 flex items-center justify-center relative ${isActive ? 'bg-blue-600 shadow-[0_0_80px_rgba(37,99,235,0.4)]' : 'bg-slate-200'}`}
             style={{ transform: `scale(${orbSize})` }}>
          
          <div className="absolute inset-0 rounded-full animate-ping bg-blue-400/20" style={{ animationDuration: '3s', display: isActive ? 'block' : 'none' }}></div>
          
          {isActive ? (
            <SpeakerWaveIcon className="w-20 h-20 text-white animate-pulse" />
          ) : (
            <MicrophoneIcon className="w-20 h-20 text-slate-400" />
          )}
        </div>

        {!isActive ? (
          <button 
            onClick={startSession}
            className="absolute -bottom-16 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-10 py-4 rounded-full font-black shadow-xl shadow-blue-200 hover:scale-105 transition-all flex items-center space-x-2"
          >
            <SparklesIcon className="w-5 h-5" />
            <span>Connect Live</span>
          </button>
        ) : (
          <button 
            onClick={stopSession}
            className="absolute -bottom-16 left-1/2 -translate-x-1/2 bg-rose-500 text-white px-10 py-4 rounded-full font-black shadow-xl shadow-rose-100 hover:scale-105 transition-all flex items-center space-x-2"
          >
            <XMarkIcon className="w-5 h-5" />
            <span>End Session</span>
          </button>
        )}
      </div>

      <div className="w-full max-w-xl bg-white rounded-3xl p-8 border border-slate-100 shadow-sm min-h-[160px] flex flex-col justify-center">
        {isActive ? (
          <div className="space-y-4">
             <div className="flex items-center space-x-2 text-blue-600 mb-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span className="text-xs font-black uppercase tracking-widest">Listening</span>
             </div>
             <p className="text-slate-600 italic text-lg leading-relaxed">
               {transcription.length > 0 ? transcription.join(' ') : "Say 'Hey Coach, I just ate a chicken salad'..."}
             </p>
          </div>
        ) : (
          <div className="text-center opacity-40">
            <p className="text-slate-400 font-medium">Your coach is offline.</p>
            {error && <p className="text-rose-500 text-xs mt-2">{error}</p>}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl opacity-60">
         <Tip icon="🍔" text="Hands-free food logging" />
         <Tip icon="🧘" text="Instant stress-relief drills" />
         <Tip icon="🔬" text="Scientific nutritional Q&A" />
      </div>
    </div>
  );
};

const Tip = ({ icon, text }: any) => (
  <div className="bg-slate-100 p-4 rounded-2xl flex items-center space-x-3">
    <span className="text-2xl">{icon}</span>
    <span className="text-xs font-bold text-slate-500 uppercase">{text}</span>
  </div>
);

export default LiveCoach;
