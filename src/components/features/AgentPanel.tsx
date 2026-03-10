import React from 'react';
import { Activity, Play, RefreshCw, Terminal as TerminalIcon, X, Edit2, Trash2 } from 'lucide-react';
import { useMissionControlStore } from '../../store/useMissionControlStore';
import { cn, STATUS_COLORS, STATUS_DOT_COLORS } from '../../utils/styles';
import { AgentIcon } from '../ui/AgentIcon';

export const AgentPanel = () => {
  const definitions = useMissionControlStore(s => s.definitions);
  const operational = useMissionControlStore(s => s.operational);
  const layouts = useMissionControlStore(s => s.layouts);
  const selectedAgentId = useMissionControlStore(s => s.selectedAgentId);
  const setSelectedAgentId = useMissionControlStore(s => s.setSelectedAgentId);
  const updateAgentStatus = useMissionControlStore(s => s.updateAgentStatus);
  const openAgentModal = useMissionControlStore(s => s.openAgentModal);
  const openDeleteModal = useMissionControlStore(s => s.openDeleteModal);
  
  if (!selectedAgentId) return null;
  
  const def = definitions[selectedAgentId];
  const op = operational[selectedAgentId];
  const layout = layouts[selectedAgentId];
  
  if (!def || !op || !layout) return null;

  const handleSimulateError = () => {
    updateAgentStatus(selectedAgentId, 'error');
  };

  const handleSimulateActive = () => {
    updateAgentStatus(selectedAgentId, 'active');
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-30 transition-opacity" 
        onClick={() => setSelectedAgentId(null)}
      />
      
      {/* Panel */}
      <div className="absolute right-0 top-0 bottom-0 w-96 bg-slate-950 border-l border-white/10 shadow-2xl z-40 flex flex-col animate-in slide-in-from-right-full duration-200 ease-out">
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-start justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border", STATUS_COLORS[op.status])}>
              <AgentIcon name={def.icon} className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{def.name}</h2>
              <p className="text-sm text-slate-400">{def.role}</p>
            </div>
          </div>
          <button onClick={() => setSelectedAgentId(null)} className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* Status & Location */}
          <div className="flex gap-4">
            <div className="flex-1 bg-slate-900 rounded-lg p-3 border border-white/5">
              <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Estado Actual</div>
              <div className={cn("text-sm font-medium flex items-center gap-2", STATUS_COLORS[op.status].split(' ')[0])}>
                <div className={cn("w-2 h-2 rounded-full", STATUS_DOT_COLORS[op.status])} />
                <span className="uppercase tracking-wider">{op.status}</span>
              </div>
            </div>
            <div className="flex-1 bg-slate-900 rounded-lg p-3 border border-white/5">
              <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Ubicación</div>
              <div className="text-sm text-slate-300 font-medium">{layout.zone}</div>
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-mono text-slate-500 uppercase">Descripción Funcional</h3>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => openAgentModal(selectedAgentId)}
                  className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <Edit2 className="w-3 h-3" /> Editar
                </button>
                <button 
                  onClick={() => openDeleteModal(selectedAgentId)}
                  className="text-xs flex items-center gap-1 text-rose-400 hover:text-rose-300 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Baja
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{def.description}</p>
          </div>

          {/* Metrics */}
          <div>
            <h3 className="text-xs font-mono text-slate-500 uppercase mb-3 flex items-center justify-between">
              <span>Telemetría en vivo</span>
              <Activity className="w-3 h-3" />
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">CPU Usage</span>
                  <span className="text-slate-200 font-mono">{op.metrics.cpu}%</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${op.metrics.cpu}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Memory (RAM)</span>
                  <span className="text-slate-200 font-mono">{op.metrics.ram}%</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${op.metrics.ram}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-900 p-3 rounded-lg border border-white/5">
                  <div className="text-[10px] text-slate-500 uppercase font-mono">Tareas Activas</div>
                  <div className="text-xl text-slate-200 font-mono mt-1">{op.metrics.tasks}</div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-white/5">
                  <div className="text-[10px] text-slate-500 uppercase font-mono">Uptime</div>
                  <div className="text-xl text-slate-200 font-mono mt-1">{op.metrics.uptime}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className="text-xs font-mono text-slate-500 uppercase mb-3">Acciones Rápidas</h3>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={handleSimulateActive}
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-lg text-sm transition-colors border border-white/5"
              >
                <Play className="w-4 h-4" /> Activar
              </button>
              <button 
                onClick={handleSimulateError}
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-lg text-sm transition-colors border border-white/5"
              >
                <RefreshCw className="w-4 h-4" /> Forzar Error
              </button>
              <button className="col-span-2 flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 py-2 rounded-lg text-sm transition-colors border border-emerald-500/20 mt-2">
                <TerminalIcon className="w-4 h-4" /> Abrir Consola Completa
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};


