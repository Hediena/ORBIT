import React from 'react';
import { useMissionControlStore } from '../../store/useMissionControlStore';
import { useAgentDirectory } from '../../hooks/useAgentDirectory';
import { cn, STATUS_COLORS, STATUS_DOT_COLORS } from '../../utils/styles';
import { AgentIcon } from '../ui/AgentIcon';

export const AgentGrid = () => {
  const selectedAgentId = useMissionControlStore(s => s.selectedAgentId);
  const setSelectedAgentId = useMissionControlStore(s => s.setSelectedAgentId);
  const { groupedAgents, totalCount } = useAgentDirectory();
  const groupBy = useMissionControlStore(s => s.groupBy);

  if (totalCount === 0) {
    return (
      <div className="flex-1 bg-[#0B1120] flex items-center justify-center p-8">
        <div className="text-center space-y-2">
          <div className="text-slate-500 font-mono text-sm uppercase tracking-wider">Sin Resultados</div>
          <p className="text-slate-600 text-sm">No hay agentes que coincidan con los filtros actuales.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#0B1120] overflow-y-auto p-8 custom-scrollbar">
      <div className="max-w-7xl mx-auto space-y-8">
        {groupedAgents.map((group) => (
          <div key={group.groupName} className="space-y-4">
            {groupBy !== 'none' && (
              <div className="flex items-center gap-4">
                <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest">
                  {group.groupName}
                </h3>
                <div className="h-px bg-white/5 flex-1" />
                <span className="text-xs font-mono text-slate-600">{group.agents.length} AGENTES</span>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {group.agents.map(({ id, def, op, layout }) => (
                <button
                  key={id}
                  onClick={() => setSelectedAgentId(id)}
                  className={cn(
                    "text-left p-5 rounded-xl border transition-all group flex flex-col gap-4",
                    selectedAgentId === id 
                      ? "bg-slate-800/80 border-white/20 shadow-lg" 
                      : "bg-slate-900/50 border-white/5 hover:bg-slate-800/50 hover:border-white/10"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", STATUS_COLORS[op.status])}>
                      <AgentIcon name={def.icon} className="w-5 h-5" />
                    </div>
                    <div className={cn("px-2 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider border flex items-center gap-1.5", 
                      op.status === 'active' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                      op.status === 'processing' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                      op.status === 'alert' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                      "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    )}>
                      <div className={cn("w-1.5 h-1.5 rounded-full", STATUS_DOT_COLORS[op.status])} />
                      {op.status}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-slate-200 group-hover:text-white transition-colors">{def.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{def.role}</p>
                  </div>

                  <div className="pt-4 border-t border-white/5 grid grid-cols-2 gap-2 mt-auto">
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Sector</div>
                      <div className="text-xs text-slate-300 truncate">{layout.zone}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Uptime</div>
                      <div className="text-xs text-slate-300 font-mono">{op.metrics.uptime}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


