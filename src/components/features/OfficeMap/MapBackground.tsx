import React from 'react';
import { MAP_ZONES, MAP_DESKS } from './constants';
import { cn } from '../../../utils/styles';

export const MapBackground = React.memo(() => {
  return (
    <>
      {/* Zones (Tactical Areas) */}
      {MAP_ZONES.map(zone => (
        <div 
          key={zone.id}
          className={cn(
            "absolute border border-white/5 bg-slate-800/20 rounded-xl pointer-events-none",
            zone.type === 'main' ? "border-emerald-500/10 bg-emerald-950/10" : ""
          )}
          style={{ 
            left: `${zone.x}%`, top: `${zone.y}%`, 
            width: `${zone.w}%`, height: `${zone.h}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="absolute -top-6 left-0 text-[10px] font-mono text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <div className={cn("w-1.5 h-1.5 rounded-full", zone.type === 'main' ? "bg-emerald-500/50" : "bg-slate-600")} />
            {zone.name}
          </div>
        </div>
      ))}

      {/* Desks (Operational Nodes) */}
      {MAP_DESKS.map(desk => (
        <div 
          key={desk.id}
          className={cn(
            "absolute rounded-md border border-white/10 bg-slate-800/40 shadow-inner pointer-events-none",
            desk.type === 'main' ? "border-emerald-500/30 bg-emerald-900/20" : ""
          )}
          style={{ 
            left: `${desk.x}%`, top: `${desk.y}%`, 
            width: `${desk.w}%`, height: `${desk.h}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          {/* Desk details (monitors/tech feel) */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-white/5 rounded-full" />
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1/3 h-1 bg-white/5 rounded-full" />
        </div>
      ))}
    </>
  );
});
