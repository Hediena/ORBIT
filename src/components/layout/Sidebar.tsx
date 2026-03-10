import React, { useState, useMemo } from 'react';
import { Search, Plus, Filter, LayoutGrid, Map as MapIcon, ChevronDown, X } from 'lucide-react';
import { useMissionControlStore, GroupByOption } from '../../store/useMissionControlStore';
import { useAgentDirectory } from '../../hooks/useAgentDirectory';
import { cn, STATUS_COLORS, STATUS_DOT_COLORS } from '../../utils/styles';
import { AgentIcon } from '../ui/AgentIcon';
import { AgentStatus } from '../../types';
import { MAP_ZONES } from '../features/OfficeMap/constants';

// Extract unique zones from MAP_ZONES
const UNIQUE_ZONES = Array.from(new Set(MAP_ZONES.map(zone => zone.name))).sort();

export const Sidebar = () => {
  const selectedAgentId = useMissionControlStore(s => s.selectedAgentId);
  const setSelectedAgentId = useMissionControlStore(s => s.setSelectedAgentId);
  const openAgentModal = useMissionControlStore(s => s.openAgentModal);
  const filters = useMissionControlStore(s => s.filters);
  const setFilters = useMissionControlStore(s => s.setFilters);
  const resetFilters = useMissionControlStore(s => s.resetFilters);
  const groupBy = useMissionControlStore(s => s.groupBy);
  const setGroupBy = useMissionControlStore(s => s.setGroupBy);
  
  const { groupedAgents, totalCount } = useAgentDirectory();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const toggleStatusFilter = (status: AgentStatus) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter(s => s !== status)
      : [...filters.statuses, status];
    setFilters({ statuses: newStatuses });
  };

  const toggleZoneFilter = (zone: string) => {
    const newZones = filters.zones.includes(zone)
      ? filters.zones.filter(z => z !== zone)
      : [...filters.zones, zone];
    setFilters({ zones: newZones });
  };

  const hasActiveFilters = filters.statuses.length > 0 || filters.zones.length > 0 || filters.search !== '';

  return (
    <aside className="w-72 border-r border-white/5 bg-slate-950/50 flex flex-col shrink-0 z-10">
      <div className="p-4 border-b border-white/5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono text-slate-500 uppercase tracking-wider">
            Directorio <span className="text-slate-600 ml-1">({totalCount})</span>
          </h2>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={cn(
                "relative p-1.5 rounded-md transition-colors",
                isFilterOpen 
                  ? "bg-blue-500/10 text-blue-400" 
                  : "hover:bg-white/5 text-slate-400 hover:text-slate-200"
              )}
              title="Filtros y Agrupación"
            >
              <Filter className="w-4 h-4" />
              {hasActiveFilters && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-blue-500 rounded-full" />
              )}
            </button>
            <button 
              onClick={() => openAgentModal()}
              className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-md transition-colors"
              title="Registrar Nuevo Agente"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Buscar agente..." 
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="w-full bg-slate-900 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
          />
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters && !isFilterOpen && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {filters.statuses.map(status => (
              <span key={status} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300 border border-white/5">
                {status}
                <button onClick={() => toggleStatusFilter(status)} className="hover:text-white"><X className="w-3 h-3" /></button>
              </span>
            ))}
            {filters.zones.map(zone => (
              <span key={zone} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300 border border-white/5">
                {zone}
                <button onClick={() => toggleZoneFilter(zone)} className="hover:text-white"><X className="w-3 h-3" /></button>
              </span>
            ))}
            <button 
              onClick={resetFilters}
              className="text-[10px] text-slate-500 hover:text-slate-300 ml-auto transition-colors"
            >
              Limpiar
            </button>
          </div>
        )}

        {/* Filter Panel */}
        {isFilterOpen && (
          <div className="pt-2 pb-1 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
            <div>
              <div className="text-[10px] uppercase font-mono text-slate-500 mb-2">Agrupar por</div>
              <div className="flex bg-slate-900 rounded-lg p-1 border border-white/5">
                {(['none', 'zone', 'status'] as GroupByOption[]).map(opt => (
                  <button
                    key={opt}
                    onClick={() => setGroupBy(opt)}
                    className={cn(
                      "flex-1 text-xs py-1.5 rounded-md capitalize transition-colors",
                      groupBy === opt ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-slate-300"
                    )}
                  >
                    {opt === 'none' ? 'Ninguno' : opt === 'zone' ? 'Zona' : 'Estado'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] uppercase font-mono text-slate-500">Filtrar Estado</div>
                {filters.statuses.length > 0 && (
                  <button onClick={() => setFilters({ statuses: [] })} className="text-[10px] text-slate-500 hover:text-slate-300">Limpiar</button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['active', 'processing', 'alert', 'error'] as AgentStatus[]).map(status => {
                  const isActive = filters.statuses.includes(status);
                  return (
                    <button
                      key={status}
                      onClick={() => toggleStatusFilter(status)}
                      className={cn(
                        "text-[10px] px-2 py-1 rounded-full border transition-colors uppercase tracking-wider font-mono flex items-center gap-1.5",
                        isActive 
                          ? cn(STATUS_COLORS[status], "border-transparent")
                          : "bg-slate-900 border-white/10 text-slate-400 hover:border-white/20"
                      )}
                    >
                      <div className={cn("w-1.5 h-1.5 rounded-full", isActive ? "bg-current" : STATUS_DOT_COLORS[status])} />
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] uppercase font-mono text-slate-500">Filtrar Zona</div>
                {filters.zones.length > 0 && (
                  <button onClick={() => setFilters({ zones: [] })} className="text-[10px] text-slate-500 hover:text-slate-300">Limpiar</button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {UNIQUE_ZONES.map(zone => {
                  const isActive = filters.zones.includes(zone);
                  return (
                    <button
                      key={zone}
                      onClick={() => toggleZoneFilter(zone)}
                      className={cn(
                        "text-[10px] px-2 py-1 rounded-full border transition-colors uppercase tracking-wider font-mono",
                        isActive 
                          ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                          : "bg-slate-900 border-white/10 text-slate-400 hover:border-white/20"
                      )}
                    >
                      {zone}
                    </button>
                  );
                })}
              </div>
            </div>
            
            {hasActiveFilters && (
              <div className="pt-2 border-t border-white/5">
                <button
                  onClick={resetFilters}
                  className="w-full py-1.5 text-xs text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-md border border-white/5 transition-colors"
                >
                  Limpiar todos los filtros
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-4 custom-scrollbar">
        {groupedAgents.map((group) => (
          <div key={group.groupName} className="space-y-1">
            {groupBy !== 'none' && (
              <div className="px-3 py-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider flex items-center justify-between">
                <span>{group.groupName}</span>
                <span>{group.agents.length}</span>
              </div>
            )}
            
            {group.agents.map(({ id, def, op }) => (
              <button
                key={id}
                onClick={() => setSelectedAgentId(id)}
                className={cn(
                  "w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-all group",
                  selectedAgentId === id 
                    ? "bg-slate-800/80 border border-white/10 shadow-sm" 
                    : "hover:bg-slate-900/50 border border-transparent"
                )}
              >
                <div className="relative shrink-0">
                  <div className={cn("w-8 h-8 rounded-md flex items-center justify-center border", STATUS_COLORS[op.status])}>
                    <AgentIcon name={def.icon} className="w-4 h-4" />
                  </div>
                  <div className={cn("absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-950", STATUS_DOT_COLORS[op.status])} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-200 truncate group-hover:text-white transition-colors">{def.name}</div>
                  <div className="text-xs text-slate-500 truncate">{def.role}</div>
                </div>
              </button>
            ))}
          </div>
        ))}
        
        {totalCount === 0 && (
          <div className="text-center py-8 text-slate-500 text-sm">
            No se encontraron agentes.
          </div>
        )}
      </div>
    </aside>
  );
};



