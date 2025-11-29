import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Settings, RefreshCcw, Plus } from 'lucide-react';
import { CheckpointModal } from './components/CheckpointModal';
import { Checkpoint } from './types';

export default function App() {
  const [count, setCount] = useState<number>(0);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastMatch, setLastMatch] = useState<number | null>(null);
  
  // Ref to track if we've already vibrated for this specific number to prevent loops
  const hasVibratedFor = useRef<number | null>(null);

  // Load from local storage
  useEffect(() => {
    const savedCount = localStorage.getItem('zen_count');
    const savedCheckpoints = localStorage.getItem('zen_checkpoints');
    if (savedCount) setCount(parseInt(savedCount));
    if (savedCheckpoints) {
      try {
        setCheckpoints(JSON.parse(savedCheckpoints));
      } catch (e) {
        console.error("Failed to parse checkpoints");
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('zen_count', count.toString());
    localStorage.setItem('zen_checkpoints', JSON.stringify(checkpoints));
  }, [count, checkpoints]);

  // Checkpoint Logic
  useEffect(() => {
    const match = checkpoints.find(cp => cp.value === count && cp.active);
    
    if (match && hasVibratedFor.current !== count) {
      // Haptic feedback
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([50, 50, 50]); // Distinct triple buzz
      }
      setLastMatch(count);
      hasVibratedFor.current = count;
      
      // Clear visual match effect after a delay
      const timer = setTimeout(() => setLastMatch(null), 1500);
      return () => clearTimeout(timer);
    }
  }, [count, checkpoints]);

  const increment = useCallback(() => {
    setCount(prev => prev + 1);
  }, []);

  const reset = useCallback(() => {
    if (window.confirm("Reset counter to zero?")) {
      setCount(0);
      setLastMatch(null);
      hasVibratedFor.current = null;
    }
  }, []);

  // Dynamic visual styles based on checkpoint match
  const isMatch = lastMatch === count;
  
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between p-6 overflow-hidden bg-zinc-950 transition-colors duration-500">
      
      {/* Background Ambience */}
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${isMatch ? 'opacity-20' : 'opacity-0'}`}>
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/30 to-transparent" />
      </div>

      {/* Top Bar */}
      <div className="w-full flex justify-between items-center z-10">
        <button 
          onClick={reset}
          className="p-3 text-zinc-600 hover:text-zinc-300 transition-colors rounded-full hover:bg-zinc-900"
          aria-label="Reset"
        >
          <RefreshCcw size={20} />
        </button>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="p-3 text-zinc-600 hover:text-zinc-300 transition-colors rounded-full hover:bg-zinc-900 relative"
          aria-label="Settings"
        >
          <Settings size={24} />
          {checkpoints.length > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full" />
          )}
        </button>
      </div>

      {/* Main Counter Display */}
      <div className="flex-1 flex flex-col items-center justify-center w-full z-10 relative">
         <div className="relative">
            <h1 
              className={`font-mono font-bold text-[18vh] leading-none tracking-tighter transition-all duration-300 select-none
                ${isMatch ? 'text-emerald-400 scale-110 drop-shadow-[0_0_30px_rgba(52,211,153,0.5)]' : 'text-zinc-100 scale-100'}
              `}
            >
              {count}
            </h1>
            
            {/* Checkpoint Label Indicator */}
            <div className={`absolute -bottom-12 left-0 right-0 text-center transition-all duration-500 ${isMatch ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
              <span className="text-emerald-500 font-medium tracking-wide uppercase text-sm bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                {checkpoints.find(cp => cp.value === count)?.label || 'Checkpoint'} Reached
              </span>
            </div>
         </div>
      </div>

      {/* Primary Action */}
      <div className="w-full max-w-xs mb-12 z-10">
        <button
          onClick={increment}
          className={`
            group relative w-full aspect-square max-w-[120px] mx-auto rounded-full 
            flex items-center justify-center 
            transition-all duration-100 ease-out active:scale-90 touch-manipulation
            ${isMatch ? 'bg-emerald-500 text-black shadow-[0_0_50px_rgba(52,211,153,0.4)]' : 'bg-white text-black shadow-lg shadow-zinc-800'}
          `}
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <Plus 
            size={48} 
            strokeWidth={2.5}
            className={`transition-transform duration-300 ${isMatch ? 'rotate-180' : 'group-hover:rotate-90'}`} 
          />
        </button>
        <div className="text-center mt-6 text-zinc-600 text-sm font-medium tracking-widest uppercase opacity-50">
          Tap to Increment
        </div>
      </div>

      {/* Settings Modal */}
      <CheckpointModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        checkpoints={checkpoints}
        setCheckpoints={setCheckpoints}
      />

    </div>
  );
}
