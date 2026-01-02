
import React, { useState, useRef, useEffect } from 'react';
import { getGeminiClient, encodeBase64, decodeBase64, decodeAudioData } from '../services/gemini';
import { Modality, Type, FunctionDeclaration, LiveServerMessage } from '@google/genai';
import { LessonRecord, TranscriptPart } from '../types';

interface Objective {
  id: string;
  label: string;
  completed: boolean;
}

const VoiceTutor: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [isInitializing, setIsInitializing] = useState(false);
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [topic, setTopic] = useState('');
  
  // Transcription & History state
  const [transcript, setTranscript] = useState<TranscriptPart[]>([]);
  const [pastLessons, setPastLessons] = useState<LessonRecord[]>([]);
  const [viewingLesson, setViewingLesson] = useState<LessonRecord | null>(null);

  // Audio Contexts
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);

  // Accumulators for streaming transcription
  const currentInputRef = useRef('');
  const currentOutputRef = useRef('');

  useEffect(() => {
    const saved = localStorage.getItem('aitc_lessons');
    if (saved) setPastLessons(JSON.parse(saved));
  }, []);

  const saveLessonsToStorage = (lessons: LessonRecord[]) => {
    localStorage.setItem('aitc_lessons', JSON.stringify(lessons));
    setPastLessons(lessons);
  };

  const completeObjectiveTool: FunctionDeclaration = {
    name: 'completeObjective',
    parameters: {
      type: Type.OBJECT,
      description: 'Mark a specific learning objective as mastered by the student.',
      properties: {
        objectiveId: {
          type: Type.STRING,
          description: 'The ID of the objective to complete (e.g., "obj1", "obj2").',
        },
        reason: {
          type: Type.STRING,
          description: 'A brief reason why the student is considered to have mastered this.',
        }
      },
      required: ['objectiveId'],
    },
  };

  const startSession = async () => {
    if (!topic.trim()) {
      alert("Please enter a study topic first!");
      return;
    }

    setIsInitializing(true);
    setMessages([`Setting up your lesson on "${topic}"...`]);
    setTranscript([]);
    currentInputRef.current = '';
    currentOutputRef.current = '';
    
    setObjectives([
      { id: 'obj1', label: `Fundamentals of ${topic}`, completed: false },
      { id: 'obj2', label: `Core mechanics & applications`, completed: false },
      { id: 'obj3', label: `Critical analysis of ${topic}`, completed: false },
    ]);

    try {
      const ai = getGeminiClient();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsInitializing(false);
            setMessages(prev => [...prev, `Connected! Let's dive into ${topic}.`]);

            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encodeBase64(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Transcription
            if (message.serverContent?.inputTranscription) {
              currentInputRef.current += message.serverContent.inputTranscription.text;
            }
            if (message.serverContent?.outputTranscription) {
              currentOutputRef.current += message.serverContent.outputTranscription.text;
            }

            if (message.serverContent?.turnComplete) {
              const newParts: TranscriptPart[] = [];
              if (currentInputRef.current) {
                newParts.push({ role: 'user', text: currentInputRef.current, timestamp: Date.now() });
                currentInputRef.current = '';
              }
              if (currentOutputRef.current) {
                newParts.push({ role: 'model', text: currentOutputRef.current, timestamp: Date.now() });
                currentOutputRef.current = '';
              }
              if (newParts.length > 0) {
                setTranscript(prev => [...prev, ...newParts]);
              }
            }

            // Handle Tool Calls
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'completeObjective') {
                  const id = fc.args.objectiveId as string;
                  setObjectives(prev => prev.map(obj => 
                    obj.id === id ? { ...obj, completed: true } : obj
                  ));
                  
                  sessionPromise.then(session => {
                    session.sendToolResponse({
                      functionResponses: {
                        id: fc.id,
                        name: fc.name,
                        response: { result: "Objective marked as completed in UI." },
                      }
                    });
                  });
                }
              }
            }

            // Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
          },
          onerror: (e) => console.error('Live API Error:', e),
          onclose: () => {
            setIsActive(false);
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{ functionDeclarations: [completeObjectiveTool] }],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: `You are an encouraging academic tutor at AI Tech Chowrasta. 
          Today's topic is: ${topic}. 
          You have three objectives: obj1 (fundamentals), obj2 (mechanics), obj3 (analysis).
          Mark objectives as completed via 'completeObjective' tool when student shows mastery.`,
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsInitializing(false);
      alert('Could not start session.');
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }

    // Save Record
    const completedCount = objectives.filter(o => o.completed).length;
    const progress = (completedCount / objectives.length) * 100;
    
    if (transcript.length > 0 || progress > 0) {
      const record: LessonRecord = {
        id: Math.random().toString(36).substr(2, 9),
        topic,
        date: Date.now(),
        progress,
        transcript: [...transcript]
      };
      saveLessonsToStorage([record, ...pastLessons]);
    }
    
    setIsActive(false);
    setTopic('');
    setMessages(prev => [...prev, 'Session saved to history.']);
  };

  const deleteLesson = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this lesson record?')) {
      const filtered = pastLessons.filter(l => l.id !== id);
      saveLessonsToStorage(filtered);
    }
  };

  const progressPercent = (objectives.filter(o => o.completed).length / (objectives.length || 1)) * 100;

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <header className="text-center">
        <h2 className="text-4xl font-bold gradient-text mb-4">Voice Tutor</h2>
        <p className="text-slate-400">Personalized oral examinations and guided learning with persistent history.</p>
      </header>

      {!isActive && !isInitializing && !viewingLesson && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
          {/* Start New Session */}
          <div className="glass p-8 rounded-3xl border border-slate-800 flex flex-col justify-center">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="p-2 bg-indigo-500/20 rounded-xl text-indigo-400">🎙️</span>
              New Session
            </h3>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-400">What do you want to master today?</label>
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Distributed Systems, Neural Architecture..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-indigo-500 transition-all shadow-inner"
              />
              <button
                onClick={startSession}
                className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 rounded-2xl font-bold text-lg transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
              >
                Start Living Lesson
              </button>
            </div>
          </div>

          {/* History Panel */}
          <div className="glass p-8 rounded-3xl border border-slate-800 flex flex-col max-h-[500px]">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="p-2 bg-violet-500/20 rounded-xl text-violet-400">📜</span>
              Past Lessons
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {pastLessons.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 italic">
                  <span className="text-4xl mb-2">🏜️</span>
                  <p>No past sessions found.</p>
                </div>
              ) : (
                pastLessons.map(lesson => (
                  <div 
                    key={lesson.id}
                    onClick={() => setViewingLesson(lesson)}
                    className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all cursor-pointer group flex items-center justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-slate-200 group-hover:text-violet-400 transition-colors">{lesson.topic}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">
                        {new Date(lesson.date).toLocaleDateString()} • {Math.round(lesson.progress)}% Mastered
                      </p>
                    </div>
                    <button 
                      onClick={(e) => deleteLesson(lesson.id, e)}
                      className="p-2 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {viewingLesson && (
        <div className="animate-fadeIn glass rounded-3xl border border-slate-800 overflow-hidden">
          <div className="p-6 bg-slate-900/50 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">{viewingLesson.topic}</h3>
              <p className="text-slate-500 text-sm">{new Date(viewingLesson.date).toLocaleString()}</p>
            </div>
            <button 
              onClick={() => setViewingLesson(null)}
              className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-bold transition-all"
            >
              Close History
            </button>
          </div>
          <div className="p-8 max-h-[600px] overflow-y-auto space-y-6 custom-scrollbar bg-slate-950/20">
            {viewingLesson.transcript.map((part, i) => (
              <div key={i} className={`flex ${part.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  part.role === 'user' 
                  ? 'bg-indigo-500 text-white rounded-tr-none' 
                  : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                }`}>
                  <p className="text-sm leading-relaxed">{part.text}</p>
                  <p className={`text-[10px] mt-2 ${part.role === 'user' ? 'text-indigo-200' : 'text-slate-500'}`}>
                    {part.role === 'user' ? 'YOU' : 'AI TECH CHOWRASTA'}
                  </p>
                </div>
              </div>
            ))}
            {viewingLesson.transcript.length === 0 && (
              <p className="text-center text-slate-500 italic">No dialogue captured for this lesson.</p>
            )}
          </div>
        </div>
      )}

      {(isActive || isInitializing) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
          {/* Live UI (Progress Ring & Visuals) */}
          <div className="lg:col-span-2 space-y-8 flex flex-col items-center">
            <div className="relative">
              <svg className="w-64 h-64 transform -rotate-90">
                <circle cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
                <circle
                  cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="8" fill="transparent"
                  strokeDasharray={754}
                  strokeDashoffset={754 - (754 * progressPercent) / 100}
                  className="text-indigo-500 transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-4 rounded-full flex items-center justify-center bg-slate-950 shadow-2xl">
                <div className={`text-6xl ${isActive ? 'animate-pulse' : ''}`}>🎙️</div>
                {isActive && (
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 animate-ping" />
                )}
              </div>
            </div>

            <div className="w-full space-y-4">
              <button
                onClick={stopSession}
                className="w-full py-5 bg-rose-500 hover:bg-rose-600 rounded-2xl font-bold text-xl shadow-xl shadow-rose-500/20 transition-all"
              >
                End Lesson & Save Record
              </button>
              
              {/* Real-time transcript preview */}
              <div className="glass p-4 rounded-xl border-slate-800 h-24 overflow-hidden relative">
                <div className="absolute top-2 left-4 text-[10px] text-slate-500 font-bold uppercase">Live Transcription</div>
                <div className="pt-4 text-slate-400 text-sm italic">
                  {currentInputRef.current && <span className="text-indigo-400">You: {currentInputRef.current}</span>}
                  {currentOutputRef.current && <span>AI: {currentOutputRef.current}</span>}
                  {!currentInputRef.current && !currentOutputRef.current && "Awaiting voice input..."}
                </div>
              </div>
            </div>
          </div>

          {/* Objectives Sidebar */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span className="p-1.5 bg-indigo-500/20 rounded-lg text-indigo-400">📋</span>
              Lesson Plan
            </h3>
            <div className="space-y-4">
              {objectives.map((obj) => (
                <div 
                  key={obj.id} 
                  className={`p-5 rounded-2xl border transition-all duration-500 ${
                    obj.completed 
                    ? 'bg-emerald-500/10 border-emerald-500/30' 
                    : 'bg-slate-900/50 border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      obj.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-700'
                    }`}>
                      {obj.completed && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold ${obj.completed ? 'text-emerald-400' : 'text-slate-200'}`}>{obj.label}</p>
                      <p className="text-xs text-slate-500 mt-1">{obj.completed ? 'Mastered!' : 'Pending demonstration.'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceTutor;
