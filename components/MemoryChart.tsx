
import React from 'react';
import { MemoryAid } from '../types';
import { Lightbulb, X, Sparkles, Anchor } from 'lucide-react';

interface MemoryChartProps {
  data: MemoryAid;
  onClose: () => void;
}

export const MemoryChart: React.FC<MemoryChartProps> = ({ data, onClose }) => {
  return (
    <div className="mt-4 rounded-xl overflow-hidden shadow-2xl bg-slate-900 border border-slate-700 text-slate-100 ring-1 ring-black/50">
      
      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3 border-b border-slate-700 bg-slate-800/50">
        <div className="flex items-center gap-2 text-indigo-400">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Memory Matrix</span>
        </div>
        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg p-1.5 transition-colors"
          aria-label="Close memory aid"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content */}
      <div className="p-4 bg-slate-900">
        
        {/* Helper Info */}
        <div className="flex items-center justify-center gap-2 mb-4 text-xs text-slate-400 bg-slate-800/50 py-1.5 rounded-full mx-auto w-max px-4 border border-slate-700/50">
           <Anchor className="w-3 h-3" />
           <span>Root suffix: <strong className="text-indigo-300 font-mono">-{data.root}</strong></span>
        </div>

        {/* Word List */}
        <div className="space-y-2">
          {data.items.map((item, idx) => (
            <div key={idx} className="flex items-center group">
              
              {/* Prefix (Right aligned) */}
              <div className="flex-1 text-right pr-3">
                <span className="text-lg font-bold text-amber-400 font-mono group-hover:text-amber-300 transition-colors">
                  {item.prefix}
                </span>
              </div>

              {/* Center Divider */}
              <div className="w-px h-8 bg-slate-700 group-hover:bg-indigo-500 group-hover:shadow-[0_0_8px_rgba(99,102,241,0.6)] transition-all"></div>

              {/* Root + Meaning (Left aligned) */}
              <div className="flex-1 pl-3 flex flex-col justify-center">
                 <div className="flex items-baseline gap-2">
                    <span className="text-lg font-medium text-slate-200 font-mono">
                      <span className="text-indigo-400 font-bold">-{data.root}</span>
                    </span>
                    <span className="text-xs text-slate-500 group-hover:text-slate-300 transition-colors truncate max-w-[100px]">
                      {item.meaning}
                    </span>
                 </div>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Mnemonic Footer */}
      <div className="px-4 py-3 bg-indigo-900/20 border-t border-slate-700 flex gap-3 items-start">
         <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
         <div>
           <p className="text-sm text-indigo-100 italic font-medium leading-relaxed">
             "{data.mnemonic}"
           </p>
         </div>
      </div>

    </div>
  );
};
