
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StudyLab from './components/StudyLab';
import VoiceTutor from './components/VoiceTutor';
import VisualGen from './components/VisualGen';
import CareerHub from './components/CareerHub';
import FeedbackModal from './components/FeedbackModal';
import { AppTab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    // Logic to show feedback occasionally
    const lastShown = localStorage.getItem('luminary_feedback_timestamp');
    const now = Date.now();
    
    // If not shown in last 24 hours
    const shouldShow = !lastShown || (now - parseInt(lastShown)) > (24 * 60 * 60 * 1000);

    if (shouldShow) {
      // Trigger after 45 seconds of usage
      const timer = setTimeout(() => {
        setShowFeedback(true);
      }, 45000);
      return () => clearTimeout(timer);
    }
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.DASHBOARD: return <Dashboard />;
      case AppTab.STUDY_LAB: return <StudyLab />;
      case AppTab.VOICE_TUTOR: return <VoiceTutor />;
      case AppTab.VISUAL_GEN: return <VisualGen />;
      case AppTab.CAREER_HUB: return <CareerHub />;
      default: return <Dashboard />;
    }
  };

  const handleCloseFeedback = () => {
    setShowFeedback(false);
    // Even if they just close it without submitting, mark as seen for now
    localStorage.setItem('luminary_feedback_timestamp', Date.now().toString());
  };

  return (
    <>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        <div className="py-4">
          {renderContent()}
        </div>
      </Layout>
      
      {showFeedback && (
        <FeedbackModal onClose={handleCloseFeedback} />
      )}
    </>
  );
};

export default App;
