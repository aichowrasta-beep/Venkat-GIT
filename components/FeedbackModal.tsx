
import React, { useState } from 'react';
import { getGeminiClient } from '../services/gemini';

interface FeedbackModalProps {
  onClose: () => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ onClose }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [thankYouMessage, setThankYouMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setIsSubmitting(true);

    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The user gave a ${rating}/5 star rating and said: "${comment}". 
        Write a very short, warm, and encouraging 1-sentence thank you message as the "AI Tech Chowrasta" platform.`,
      });
      setThankYouMessage(response.text || "Thank you for your valuable feedback!");
      
      // Store that user has given feedback to prevent showing it again soon
      localStorage.setItem('luminary_feedback_timestamp', Date.now().toString());
    } catch (err) {
      setThankYouMessage("Thank you for helping us improve AI Tech Chowrasta!");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (thankYouMessage) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
        <div className="glass max-w-md w-full p-8 rounded-3xl border border-indigo-500/30 text-center space-y-6">
          <div className="text-5xl">✨</div>
          <h3 className="text-2xl font-bold gradient-text">Response Received</h3>
          <p className="text-slate-300 italic">"{thankYouMessage}"</p>
          <button 
            onClick={onClose}
            className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl transition-all"
          >
            Back to Learning
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
      <div className="glass max-w-md w-full p-8 rounded-3xl border border-slate-700 shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <header className="text-center mb-8">
          <h3 className="text-2xl font-bold mb-2">Enjoying AI Tech Chowrasta?</h3>
          <p className="text-slate-400 text-sm">Help us shape the future of AI education.</p>
        </header>

        <div className="space-y-6">
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className={`text-3xl transition-all transform hover:scale-125 ${
                  rating >= star ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-slate-600 grayscale opacity-50'
                }`}
              >
                ⭐
              </button>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How can we make your study sessions better?"
            className="w-full h-32 bg-slate-900/50 border border-slate-700 rounded-2xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none transition-all"
          />

          <button
            onClick={handleSubmit}
            disabled={rating === 0 || isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/20 transition-all active:scale-95"
          >
            {isSubmitting ? 'Processing...' : 'Submit Feedback'}
          </button>
          
          <p className="text-center text-[10px] text-slate-500 uppercase tracking-widest">
            Your feedback is analyzed by Gemini AI
          </p>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
