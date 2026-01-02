
import React, { useState } from 'react';
import { analyzeStudyNotes } from '../services/gemini';
import { StudyInsight } from '../types';

const StudyLab: React.FC = () => {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<StudyInsight | null>(null);

  const handleAnalyze = async () => {
    if (!notes.trim()) return;
    setLoading(true);
    try {
      const data = await analyzeStudyNotes(notes);
      setInsight(data);
    } catch (err) {
      console.error(err);
      alert('Failed to analyze notes. Please check your API key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="text-center">
        <h2 className="text-4xl font-bold gradient-text mb-4">Study Lab</h2>
        <p className="text-slate-400">Paste your messy notes and let Gemini synthesize them into master materials.</p>
      </header>

      <div className="glass p-6 rounded-2xl border border-slate-800">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste your lecture transcript or raw notes here..."
          className="w-full h-64 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none transition-all"
        />
        <div className="mt-4 flex justify-end">
          <button
            onClick={handleAnalyze}
            disabled={loading || !notes.trim()}
            className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Synthesizing...
              </span>
            ) : (
              'Generate Insights 🚀'
            )}
          </button>
        </div>
      </div>

      {insight && (
        <div className="space-y-10 py-10 animate-fadeIn">
          <section className="glass p-8 rounded-2xl border border-indigo-500/20">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
              <span className="text-indigo-400">📝</span> Executive Summary
            </h3>
            <p className="text-slate-300 leading-relaxed">{insight.summary}</p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="glass p-8 rounded-2xl border border-violet-500/20">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="text-violet-400">🧠</span> Key Terms
              </h3>
              <div className="space-y-4">
                {insight.keyTerms.map((item, idx) => (
                  <div key={idx} className="group">
                    <p className="text-violet-400 font-bold mb-1">{item.term}</p>
                    <p className="text-slate-400 text-sm group-hover:text-slate-200 transition-colors">{item.definition}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass p-8 rounded-2xl border border-emerald-500/20">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="text-emerald-400">🎯</span> Knowledge Check
              </h3>
              <div className="space-y-6">
                {insight.quiz.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="font-medium mb-3">{q.question}</p>
                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => (
                        <button key={oIdx} className="w-full text-left p-2 rounded bg-slate-800 hover:bg-slate-700 text-sm transition-colors border border-slate-700">
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyLab;
