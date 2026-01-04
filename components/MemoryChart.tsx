
import React from 'react';
import { MemoryAid } from '../types';
import { Lightbulb, X, Sparkles } from 'lucide-react';

interface MemoryChartProps {
  data: MemoryAid;
  onClose: () => void;
}

export const MemoryChart: React.FC<MemoryChartProps> = ({ data, onClose }) => {
  return (
    <div className="mt-4 rounded-xl overflow-hidden relative animate-in fade-in slide-in-from-top-2 duration-300 ring-1 ring-slate-900/5 shadow-2xl">
      
      {/* Dark Theme Container */}
      <div className="bg-[#0F172A] relative p-5">
        
        {/* Background Gradients/Effects */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex justify-between items-start mb-6 relative z-10 border-b border-slate-800/60 pb-3">
          <div className="flex flex-col">
            <h4 className="text-indigo-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-1">
              <Sparkles className="w-3 h-3" />
              Word Matrix
            </h4>
            <span className="text-slate-400 text-[10px]">Root pattern: <span className="text-white font-mono bg-slate-800 px-1.5 py-0.5 rounded ml-1">-{data.root}</span></span>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-500 hover:text-white hover:bg-slate-800 rounded-full p-1 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* The Chart / List */}
        <div className="relative z-10 mb-6">
          <div className="space-y-0.5 font-mono">
            {data.items.map((item, idx) => (
              <div key={idx} className="flex items-stretch group hover:bg-slate-800/50 rounded-lg transition-colors py-1 px-2 -mx-2">
                
                {/* Left Side: Prefix */}
                <div className="flex-1 text-right pr-4 flex flex-col justify-center">
                  <span className="text-lg font-bold text-amber-400 drop-shadow-sm group-hover:text-amber-300 transition-colors">
                    {item.prefix}
                  </span>
                </div>

                {/* Center: Axis Line & Connector */}
                <div className="w-4 flex flex-col items-center justify-center relative">
                  {/* The vertical timeline line */}
                  <div className="absolute top-0 bottom-0 w-px bg-slate-700/50"></div>
                  {/* The horizontal tick */}
                  <div className="w-full h-px bg-slate-600 relative z-10"></div>
                  {/* The dot */}
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-500 group-hover:bg-indigo-400 group-hover:shadow-[0_0_8px_rgba(129,140,248,0.8)] transition-all absolute z-20"></div>
                </div>

                {/* Right Side: Root & Meaning */}
                <div className="flex-1 pl-4 flex flex-col justify-center">
                   <div className="flex items-baseline gap-2">
                      <span className="text-lg text-slate-200 tracking-wide">
                        <span className="text-indigo-400 font-bold">{data.root}</span>
                      </span>
                      <span className="text-xs text-slate-500 font-sans group-hover:text-slate-300 transition-colors">
                        {item.meaning}
                      </span>
                   </div>
                   <div className="text-[10px] text-slate-600 font-sans opacity-0 group-hover:opacity-100 transition-opacity -mt-0.5">
                      {item.prefix}{data.root}
                   </div>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Mnemonic Footer */}
        <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50 relative overflow-hidden group">
           <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
           <div className="flex gap-3">
             <div className="mt-1 min-w-[16px]">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
             </div>
             <div>
               <p className="text-sm text-slate-200 italic leading-relaxed font-medium">
                 "{data.mnemonic}"
               </p>
               <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-wider font-semibold">Memory Aid</p>
             </div>
           </div>
        </div>

      </div>
    </div>
  );
};
