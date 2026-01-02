
import React, { useState, useEffect } from 'react';
import { generateStudyVisual } from '../services/gemini';

interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}

const VisualGen: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem('aitc_visual_history');
    if (saved) {
      try {
        setImages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse visual history", e);
      }
    }
  }, []);

  // Save to history helper
  const saveToHistory = (newImages: GeneratedImage[]) => {
    setImages(newImages);
    localStorage.setItem('aitc_visual_history', JSON.stringify(newImages));
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const url = await generateStudyVisual(prompt);
      const newImage: GeneratedImage = { 
        url, 
        prompt, 
        timestamp: Date.now() 
      };
      saveToHistory([newImage, ...images]);
      setPrompt(''); // Clear prompt after success
    } catch (err) {
      console.error(err);
      alert('Failed to generate image. Please check API settings.');
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear your entire visual history? This cannot be undone.')) {
      saveToHistory([]);
    }
  };

  const deleteImage = (timestamp: number) => {
    const filtered = images.filter(img => img.timestamp !== timestamp);
    saveToHistory(filtered);
  };

  return (
    <div className="space-y-10">
      <header className="text-center max-w-2xl mx-auto">
        <h2 className="text-4xl font-bold gradient-text mb-4">Visual Studio</h2>
        <p className="text-slate-400">Transform complex educational concepts into stunning visuals for your projects and presentations.</p>
      </header>

      {/* Input Section */}
      <div className="glass p-2 rounded-3xl border border-slate-800 max-w-4xl mx-auto flex flex-col md:flex-row gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          placeholder="e.g. A detailed cross-section of a futuristic fusion reactor..."
          className="flex-1 bg-transparent border-none focus:outline-none text-slate-200 text-lg px-6 py-4"
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="px-10 py-4 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Painting...
            </>
          ) : (
            <>Generate ✨</>
          )}
        </button>
      </div>

      {/* Results & History Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <span className="text-indigo-400">🖼️</span> 
            Your Gallery
            {images.length > 0 && <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full ml-2 font-normal">{images.length} assets</span>}
          </h3>
          {images.length > 0 && (
            <button 
              onClick={clearHistory}
              className="text-xs text-slate-500 hover:text-rose-400 font-bold uppercase tracking-widest transition-colors"
            >
              Clear Gallery
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Loading State Skeleton */}
          {loading && (
            <div className="glass aspect-video rounded-3xl border border-indigo-500/30 flex flex-col items-center justify-center animate-pulse overflow-hidden relative">
               <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent" />
               <div className="w-12 h-12 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin mb-4" />
               <p className="text-indigo-400 font-medium z-10">Creating your masterpiece...</p>
            </div>
          )}

          {images.map((img) => (
            <div key={img.timestamp} className="glass rounded-3xl overflow-hidden border border-slate-800 group animate-fadeIn flex flex-col">
              <div className="aspect-video relative overflow-hidden bg-slate-900">
                <img 
                  src={img.url} 
                  alt={img.prompt} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  loading="lazy"
                />
                
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-6">
                   <div className="flex justify-end">
                      <button 
                        onClick={() => deleteImage(img.timestamp)}
                        className="p-2 bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl transition-all backdrop-blur-md"
                        title="Delete from history"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                   </div>
                   <p className="text-white text-sm italic leading-relaxed line-clamp-3 bg-black/20 p-3 rounded-xl backdrop-blur-sm border border-white/10">
                    "{img.prompt}"
                   </p>
                </div>
              </div>
              
              <div className="p-4 flex justify-between items-center bg-slate-900/50">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase">AI Generated</span>
                  <span className="text-[10px] text-slate-500">{new Date(img.timestamp).toLocaleDateString()}</span>
                </div>
                <button 
                  onClick={() => {
                     const link = document.createElement('a');
                     link.href = img.url;
                     link.download = `aitc-visual-${img.timestamp}.png`;
                     link.click();
                  }}
                  className="px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white transition-all text-xs font-bold rounded-xl border border-indigo-500/20"
                >
                  Download HD
                </button>
              </div>
            </div>
          ))}

          {images.length === 0 && !loading && (
            <div className="md:col-span-2 py-32 text-center border-2 border-dashed border-slate-800 rounded-3xl group hover:border-indigo-500/30 transition-colors">
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-500">🌌</div>
              <p className="text-slate-500 text-lg">Your creative journey starts here.</p>
              <p className="text-slate-600 text-sm mt-1">Describe a concept above to generate your first visual asset.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VisualGen;
