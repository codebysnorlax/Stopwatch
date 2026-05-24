import React, { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { TimerMode } from './types';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import FocusModeOverlay from './components/FocusModeOverlay';

export default function App() {
  const isFocusMode = useAppStore(state => state.isFocusMode);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Logic for Space, R, L can be delegated via custom event or handled globally
      // Here we just trigger a global event that specific stores/views can listen to
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      if (e.code === 'Space') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('timer-action-space'));
      } else if (e.code === 'KeyR') {
        window.dispatchEvent(new CustomEvent('timer-action-r'));
      } else if (e.code === 'KeyL') {
        window.dispatchEvent(new CustomEvent('timer-action-l'));
      } else if (e.code === 'Escape' && isFocusMode) {
        useAppStore.getState().setFocusMode(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode]);

  return (
    <div className="flex h-screen bg-[#070708] text-gray-100 overflow-hidden font-sans selection:bg-indigo-500/30">
      <Sidebar />
      <MainContent />
      {isFocusMode && <FocusModeOverlay />}
    </div>
  );
}
