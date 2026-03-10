import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Terminal, Search, Lock, Unlock, Trash2, Filter } from 'lucide-react';
import { useMissionControlStore } from '../../store/useMissionControlStore';
import { cn } from '../../utils/styles';

type LogLevel = 'info' | 'warn' | 'error' | 'success';

export const LogConsole = () => {
  const logs = useMissionControlStore(s => s.logs);
  const definitions = useMissionControlStore(s => s.definitions);
  const selectedAgentId = useMissionControlStore(s => s.selectedAgentId);
  const recordTelemetry = useMissionControlStore(s => s.recordTelemetry);
  const clearLogs = useMissionControlStore(s => s.clearLogs);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const bootLogged = useRef(false);

  // Local State for Observability
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<LogLevel[]>([]);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);

  // Initial boot log
  useEffect(() => {
    if (!bootLogged.current) {
      recordTelemetry({ type: 'SYSTEM_BOOT', message: 'Sistema de telemetría inicializado. Conexión establecida.' });
      bootLogged.current = true;
    }
  }, [recordTelemetry]);

  // Derived State: Filtered Logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // 1. Isolate Agent Filter
      if (isolateSelected && selectedAgentId && log.agentId !== selectedAgentId) {
        return false;
      }
      
      // 2. Level Filter
      if (levelFilter.length > 0 && !levelFilter.includes(log.level)) {
        return false;
      }

      // 3. Search Filter
      if (search) {
        const query = search.toLowerCase();
        const agentName = log.agentId ? definitions[log.agentId]?.name.toLowerCase() || '' : '';
        if (!log.message.toLowerCase().includes(query) && !agentName.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [logs, isolateSelected, selectedAgentId, levelFilter, search, definitions]);

  // Auto-scroll logic
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredLogs, autoScroll]);

  // Disable isolate if selection is cleared
  useEffect(() => {
    if (!selectedAgentId && isolateSelected) {
      setIsolateSelected(false);
    }
  }, [selectedAgentId, isolateSelected]);

  const toggleLevel = (level: LogLevel) => {
    setLevelFilter(prev => 
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const getLevelColor = (level: string) => {
    switch(level) {
      case 'error': return 'text-rose-400';
      case 'warn': return 'text-amber-400';
      case 'success': return 'text-emerald-400';
      default: return 'text-blue-400';
    }
  };

  const selectedAgentName = selectedAgentId ? definitions[selectedAgentId]?.name : null;

  return (
    <div className="h-64 border-t border-white/5 bg-slate-950 flex flex-col shrink-0 z-10">
      {/* Console Header / Toolbar */}
      <div className="h-10 border-b border-white/5 flex items-center justify-between px-4 bg-slate-900/80 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-slate-500 uppercase flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5" /> Telemetry
          </span>
          
          <div className="h-4 w-px bg-white/10" />
          
          {/* Search */}
          <div className="relative flex items-center">
            <Search className="w-3 h-3 absolute left-2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Buscar en logs..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-950 border border-white/10 rounded-md pl-7 pr-2 py-1 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 w-48 font-mono"
            />
          </div>

          {/* Level Filters */}
          <div className="flex items-center gap-1.5">
            {(['info', 'warn', 'error'] as LogLevel[]).map(level => {
              const isActive = levelFilter.includes(level);
              return (
                <button
                  key={level}
                  onClick={() => toggleLevel(level)}
                  className={cn(
                    "text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-mono transition-colors",
                    isActive 
                      ? cn("bg-slate-800", getLevelColor(level), "border-white/20")
                      : "bg-transparent text-slate-500 border-transparent hover:bg-white/5"
                  )}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Isolate Selected Agent */}
          {selectedAgentId && selectedAgentName && (
            <button
              onClick={() => setIsolateSelected(!isolateSelected)}
              className={cn(
                "text-xs px-2.5 py-1 rounded-md border transition-colors flex items-center gap-1.5 font-mono",
                isolateSelected 
                  ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                  : "bg-slate-900 text-slate-400 border-white/10 hover:bg-slate-800"
              )}
            >
              <Filter className="w-3 h-3" />
              Solo {selectedAgentName}
            </button>
          )}

          <div className="h-4 w-px bg-white/10" />

          {/* Auto-scroll Toggle */}
          <button 
            onClick={() => setAutoScroll(!autoScroll)}
            className={cn(
              "p-1.5 rounded-md transition-colors flex items-center gap-1.5 text-xs font-mono",
              autoScroll ? "text-emerald-400 hover:bg-emerald-500/10" : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
            )}
            title={autoScroll ? "Pausar auto-scroll" : "Reanudar auto-scroll"}
          >
            {autoScroll ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">{autoScroll ? 'Siguiendo' : 'Pausado'}</span>
          </button>

          {/* Clear Logs */}
          <button 
            onClick={clearLogs}
            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors"
            title="Limpiar consola"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Log Output */}
      <div 
        ref={scrollRef} 
        onWheel={() => { if (autoScroll) setAutoScroll(false); }} // Pause auto-scroll on manual scroll
        className="flex-1 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed space-y-1 custom-scrollbar"
      >
        {filteredLogs.length === 0 && (
          <div className="text-slate-600 text-center py-4">No hay eventos que coincidan con los filtros.</div>
        )}
        {filteredLogs.map(log => {
          const def = log.agentId ? definitions[log.agentId] : null;
          const isSelected = log.agentId === selectedAgentId;
          
          return (
            <div 
              key={log.id} 
              className={cn(
                "flex gap-3 px-2 py-1 rounded transition-colors group",
                isSelected ? "bg-blue-500/5 border border-blue-500/10" : "hover:bg-white/5 border border-transparent"
              )}
            >
              <span className="text-slate-600 shrink-0 select-none">[{log.timestamp}]</span>
              <span className={cn("shrink-0 uppercase w-12 select-none font-medium", getLevelColor(log.level))}>
                {log.level}
              </span>
              {def && (
                <span className={cn(
                  "shrink-0 select-none",
                  isSelected ? "text-blue-400 font-medium" : "text-slate-500"
                )}>
                  [{def.name}]
                </span>
              )}
              <span className={cn(
                "break-words",
                log.level === 'error' ? "text-rose-200" : 
                log.level === 'warn' ? "text-amber-200" : "text-slate-300"
              )}>
                {log.message}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};



