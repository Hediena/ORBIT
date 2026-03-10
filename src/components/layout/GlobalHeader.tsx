import React from 'react';
import { Clock, LayoutGrid, Map as MapIcon, Settings, Zap } from 'lucide-react';
import { useMissionControlStore } from '../../store/useMissionControlStore';
import { cn } from '../../utils/styles';

export const GlobalHeader = () => {
  const { viewMode, setViewMode } = useMissionControlStore();

  return (
    <header className="h-14 border-b border-white/5 bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-20 relative">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-emerald-400 font-mono text-sm font-semibold tracking-wider">
          <Zap className="w-4 h-4" />
          <span>NEXUS COMMAND</span>
        </div>
        <div className="h-4 w-px bg-white/10 mx-2" />
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> PROD</span>
          <span className="flex items-center gap-1 ml-3"><Clock className="w-3 h-3" /> 99.9% Uptime</span>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="flex bg-slate-900 rounded-lg p-1 border border-white/5">
          <button 
            onClick={() => setViewMode('map')}
            className={cn("p-1.5 rounded-md transition-colors", viewMode === 'map' ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300")}
            title="Map View"
          >
            <MapIcon className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setViewMode('grid')}
            className={cn("p-1.5 rounded-md transition-colors", viewMode === 'grid' ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300")}
            title="Grid View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
        <button className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
