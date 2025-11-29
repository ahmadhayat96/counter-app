import React, { useState } from 'react';
import { Checkpoint } from '../types';
import { generateCheckpoints } from '../services/aiService';
import { Trash2, Plus, Sparkles, X, Loader2, Check } from 'lucide-react';

interface CheckpointModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkpoints: Checkpoint[];
  setCheckpoints: React.Dispatch<React.SetStateAction<Checkpoint[]>>;
}

export const CheckpointModal: React.FC<CheckpointModalProps> = ({ isOpen, onClose, checkpoints, setCheckpoints }) => {
  const [newVal, setNewVal] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tab, setTab] = useState<'manual' | 'ai'>('manual');

  if (!isOpen) return null;

  const addCheckpoint = (val: number, label?: string) => {
    if (checkpoints.some(cp => cp.value === val)) return;
    const newCp: Checkpoint = {
      id: Date.now().toString() + Math.random().toString(),
      value: val,
      label,
      active: true,
    };
    setCheckpoints(prev => [...prev, newCp].sort((a, b) => a.value - b.value));
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(newVal);
    if (!isNaN(num)) {
      addCheckpoint(num, 'Manual');
      setNewVal('');
    }
  };

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    
    setIsLoading(true);
    try {
      const result = await generateCheckpoints(aiPrompt);
      result.numbers.forEach(num => addCheckpoint(num, result.theme));
      setTab('manual'); // Switch back to list view to show results
    } catch (err) {
      alert("Failed to generate numbers. Please check your API key or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const removeCheckpoint = (id: string) => {
    setCheckpoints(prev => prev.filter(cp => cp.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
          <h2 className="text-xl font-semibold text-zinc-100">Checkpoints</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-800">
          <button 
            onClick={() => setTab('manual')}
            className={`flex-1 p-3 text-sm font-medium transition-colors ${tab === 'manual' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-800/50'}`}
          >
            Manage
          </button>
          <button 
             onClick={() => setTab('ai')}
             className={`flex-1 p-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${tab === 'ai' ? 'bg-indigo-500/10 text-indigo-400 border-b-2 border-indigo-500' : 'text-zinc-400 hover:text-indigo-300 hover:bg-zinc-800/50'}`}
          >
            <Sparkles size={14} /> AI Suggest
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 min-h-[300px]">
          {tab === 'manual' ? (
            <div className="space-y-6">
              <form onSubmit={handleManualAdd} className="flex gap-2">
                <input
                  type="number"
                  value={newVal}
                  onChange={(e) => setNewVal(e.target.value)}
                  placeholder="Enter a number..."
                  className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-600"
                  autoFocus
                />
                <button 
                  type="submit"
                  disabled={!newVal}
                  className="bg-white text-black rounded-xl px-4 py-2 font-medium disabled:opacity-50 hover:bg-zinc-200 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </form>

              <div className="space-y-2">
                {checkpoints.length === 0 ? (
                  <div className="text-center text-zinc-500 py-8">
                    <p>No checkpoints set.</p>
                    <p className="text-sm mt-1">The phone will vibrate when the counter hits these numbers.</p>
                  </div>
                ) : (
                  checkpoints.map(cp => (
                    <div key={cp.id} className="flex items-center justify-between bg-zinc-950/50 border border-zinc-800 p-3 rounded-xl group hover:border-zinc-700 transition-colors">
                      <div className="flex flex-col">
                        <span className="text-xl font-mono font-bold text-white">{cp.value}</span>
                        {cp.label && <span className="text-xs text-zinc-500">{cp.label}</span>}
                      </div>
                      <button 
                        onClick={() => removeCheckpoint(cp.id)}
                        className="p-2 text-zinc-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6 h-full flex flex-col">
              <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl text-indigo-200 text-sm">
                Ask Gemini to generate interesting checkpoints. Try "Fibonacci sequence", "Multiples of 100", or "Famous years in history".
              </div>
              
              <form onSubmit={handleAiGenerate} className="flex flex-col gap-4 flex-1">
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g., 'Powers of 2 up to 1024' or 'Lucky numbers'"
                  className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl p-4 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                />
                <button 
                  type="submit"
                  disabled={isLoading || !aiPrompt.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-4 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                  Generate Numbers
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
