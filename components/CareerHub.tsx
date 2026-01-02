
import React, { useState, useRef } from 'react';
import { analyzeCareerData } from '../services/gemini';
import { CareerInsight } from '../types';

const CareerHub: React.FC = () => {
  const [profile, setProfile] = useState('');
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<CareerInsight | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file for accurate resume parsing.');
        return;
      }
      setSelectedFile(file);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async () => {
    if (!profile.trim() && !selectedFile) {
      alert('Please provide some info or upload a resume.');
      return;
    }
    
    setLoading(true);
    try {
      let fileData = undefined;
      if (selectedFile) {
        const base64 = await fileToBase64(selectedFile);
        fileData = { data: base64, mimeType: selectedFile.type };
      }
      
      const data = await analyzeCareerData(profile, fileData);
      setInsight(data);
    } catch (err) {
      console.error(err);
      alert('Error fetching career insights. Ensure your PDF is not password protected.');
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="text-center">
        <h2 className="text-4xl font-bold gradient-text mb-4">Career Architect</h2>
        <p className="text-slate-400">Bridge the gap between graduation and your dream job with AI-powered guidance.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Text Input */}
        <div className="glass p-8 rounded-3xl border border-slate-800 flex flex-col">
          <h3 className="text-xl font-semibold mb-2">Additional Context</h3>
          <p className="text-sm text-slate-500 mb-4 italic">Tell us about your goals or interests.</p>
          <textarea
            value={profile}
            onChange={(e) => setProfile(e.target.value)}
            placeholder="e.g. I want to transition into Cloud Engineering and prefer remote work..."
            className="flex-1 min-h-[160px] bg-slate-900/50 border border-slate-700 rounded-2xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none transition-all"
          />
        </div>

        {/* Right Side: File Upload */}
        <div className="glass p-8 rounded-3xl border border-slate-800 flex flex-col">
          <h3 className="text-xl font-semibold mb-2">Resume Upload</h3>
          <p className="text-sm text-slate-500 mb-4 italic">Upload your PDF for automated parsing.</p>
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 ${
              selectedFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-700 hover:border-indigo-500/50 hover:bg-white/5'
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".pdf" 
              className="hidden" 
            />
            
            {!selectedFile ? (
              <>
                <div className="text-4xl mb-3">📄</div>
                <p className="text-slate-400 text-sm font-medium">Click to select PDF</p>
                <p className="text-slate-600 text-[10px] mt-1 uppercase tracking-tighter">PDF Resume preferred</p>
              </>
            ) : (
              <div className="text-center p-4">
                <div className="text-emerald-400 text-3xl mb-2">✅</div>
                <p className="text-emerald-400 text-sm font-bold truncate max-w-[200px]">{selectedFile.name}</p>
                <button 
                  onClick={(e) => { e.stopPropagation(); removeFile(); }}
                  className="mt-3 text-xs text-rose-400 hover:text-rose-300 font-bold uppercase tracking-wider"
                >
                  Remove File
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={loading || (!profile.trim() && !selectedFile)}
          className="px-16 py-5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-900 font-bold text-lg rounded-2xl shadow-xl shadow-emerald-500/20 transition-all active:scale-95 flex items-center gap-3"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Architecting...
            </>
          ) : (
            'Generate Career Roadmap 🚀'
          )}
        </button>
      </div>

      {insight && (
        <div className="space-y-8 animate-fadeIn py-8">
          <section className="glass p-8 rounded-3xl border border-emerald-500/10">
            <h4 className="text-2xl font-bold mb-4 text-emerald-400">Strategic Feedback</h4>
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{insight.feedback}</p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass p-8 rounded-3xl border border-indigo-500/10">
              <h4 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="text-indigo-400">🚀</span> Skills to Build
              </h4>
              <ul className="space-y-3">
                {insight.suggestions.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass p-8 rounded-3xl border border-violet-500/10">
              <h4 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="text-violet-400">🎤</span> Practice Questions
              </h4>
              <div className="space-y-4">
                {insight.interviewQuestions.map((q, i) => (
                  <div key={i} className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/10 italic text-slate-400 text-sm">
                    "{q}"
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerHub;
