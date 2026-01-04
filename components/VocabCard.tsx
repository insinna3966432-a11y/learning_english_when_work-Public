
import React, { useState } from 'react';
import { VocabWord, MemoryAid } from '../types';
import { BookOpen, AlertCircle, Loader2, BrainCircuit } from 'lucide-react';
import { MemoryChart } from './MemoryChart';

interface VocabCardProps {
  item: VocabWord;
  onPlayWord?: (word: string) => void;
  onGenerateMemory?: (word: string) => Promise<MemoryAid>;
  isPlaying?: boolean;
}

export const VocabCard: React.FC<VocabCardProps> = ({ item, onPlayWord, onGenerateMemory, isPlaying = false }) => {
  const [memoryData, setMemoryData] = useState<MemoryAid | null>(null);
  const [loadingMemory, setLoadingMemory] = useState(false);
  const [showMemory, setShowMemory] = useState(false);

  const handleMemoryClick = async () => {
    if (showMemory) {
      setShowMemory(false);
      return;
    }

    if (memoryData) {
      setShowMemory(true);
      return;
    }

    if (onGenerateMemory) {
      setLoadingMemory(true);
      try {
        const data = await onGenerateMemory(item.word);
        setMemoryData(data);
        setShowMemory(true);
      } catch (e) {
        console.error("Failed to generate memory aid", e);
      } finally {
        setLoadingMemory(false);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.08)] transition-all duration-300 group">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-xl font-bold text-slate-800 tracking-tight">{item.word}</h3>
          <p className="text-sm text-slate-500 italic mt-0.5 font-medium">
            {item.definition}
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 ml-2 shrink-0">
          {/* Memory Button */}
          {onGenerateMemory && (
            <button
              onClick={handleMemoryClick}
              disabled={loadingMemory}
              className={`
                p-2 rounded-full transition-all flex items-center justify-center w-9 h-9 border
                ${showMemory 
                  ? 'bg-indigo-100 text-indigo-600 border-indigo-200 shadow-inner' 
                  : 'bg-white text-slate-400 border-slate-100 hover:border-indigo-200 hover:text-indigo-600 hover:bg-indigo-50 hover:shadow-sm'
                }
              `}
              title="Generate Memory Matrix"
            >
              {loadingMemory ? (
                 <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                 <BrainCircuit className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Audio Button */}
          {onPlayWord && (
            <button 
              onClick={() => onPlayWord(item.word)}
              disabled={isPlaying}
              className={`
                p-2 rounded-full transition-all flex items-center justify-center w-9 h-9 border
                ${isPlaying 
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait' 
                  : 'bg-white text-slate-400 border-slate-100 hover:border-indigo-200 hover:text-indigo-600 hover:bg-indigo-50 hover:shadow-sm'
                }
              `}
              title="Listen to word"
            >
              {isPlaying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
      
      <div className="bg-slate-50 rounded-lg py-2.5 px-3.5 text-sm text-slate-700 border-l-2 border-indigo-300">
        <span className="font-semibold text-[10px] text-indigo-500 uppercase tracking-wider mb-0.5 block">Example</span>
        "{item.example}"
      </div>

      {/* Memory Chart Expansion */}
      {showMemory && memoryData && (
        <MemoryChart data={memoryData} onClose={() => setShowMemory(false)} />
      )}
    </div>
  );
};
