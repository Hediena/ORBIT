import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AgentDefinition, AgentLayout, AgentOperational, AgentStatus, LogEntry, TelemetryEvent } from '../types';
import { MOCK_DEFINITIONS, MOCK_LAYOUTS, MOCK_OPERATIONAL } from '../data/mockAgents';
import { getZoneForPosition, MAP_DESKS } from '../components/features/OfficeMap/constants';

export interface FilterState {
  search: string;
  statuses: AgentStatus[];
  zones: string[];
}

export type GroupByOption = 'none' | 'zone' | 'status';

interface MissionControlState {
  // Workspace (Persistent)
  viewMode: 'map' | 'grid';
  definitions: Record<string, AgentDefinition>;
  layouts: Record<string, AgentLayout>;

  // Runtime (Ephemeral)
  operational: Record<string, AgentOperational>;
  logs: LogEntry[];

  // UI (Ephemeral)
  selectedAgentId: string | null;
  isAgentModalOpen: boolean;
  editingAgentId: string | null;
  isDeleteModalOpen: boolean;
  deletingAgentId: string | null;
  
  // Exploration (Ephemeral)
  filters: FilterState;
  groupBy: GroupByOption;

  // Actions
  setViewMode: (mode: 'map' | 'grid') => void;
  setSelectedAgentId: (id: string | null) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  setGroupBy: (groupBy: GroupByOption) => void;
  openAgentModal: (agentId?: string) => void;
  closeAgentModal: () => void;
  openDeleteModal: (agentId: string) => void;
  closeDeleteModal: () => void;
  addAgent: (def: Omit<AgentDefinition, 'id'>) => void;
  updateAgent: (id: string, def: Partial<AgentDefinition>) => void;
  removeAgent: (id: string) => void;
  updateAgentStatus: (id: string, status: AgentStatus) => void;
  updateAgentLocation: (id: string, x: number, y: number) => boolean;
  recordTelemetry: (event: TelemetryEvent) => void;
  clearLogs: () => void;
}

export const useMissionControlStore = create<MissionControlState>()(
  persist(
    (set, get) => ({
      viewMode: 'map',
      definitions: MOCK_DEFINITIONS,
      layouts: MOCK_LAYOUTS,
      
      operational: MOCK_OPERATIONAL,
      logs: [],
      selectedAgentId: null,
      isAgentModalOpen: false,
      editingAgentId: null,
      isDeleteModalOpen: false,
      deletingAgentId: null,
      
      filters: { search: '', statuses: [], zones: [] },
      groupBy: 'none',

      setViewMode: (mode) => set({ viewMode: mode }),
      setSelectedAgentId: (id) => set({ selectedAgentId: id }),
      setFilters: (newFilters) => set((state) => ({ filters: { ...state.filters, ...newFilters } })),
      resetFilters: () => set({ filters: { search: '', statuses: [], zones: [] } }),
      setGroupBy: (groupBy) => set({ groupBy }),
      
      openAgentModal: (agentId) => set({ isAgentModalOpen: true, editingAgentId: agentId || null }),
      closeAgentModal: () => set({ isAgentModalOpen: false, editingAgentId: null }),

      openDeleteModal: (agentId) => set({ isDeleteModalOpen: true, deletingAgentId: agentId }),
      closeDeleteModal: () => set({ isDeleteModalOpen: false, deletingAgentId: null }),

      addAgent: (def) => {
        const id = `a${Date.now().toString(36)}`; // Secure-enough ID for this scope
        const state = get();
        
        // Find an empty desk
        let spawnX = 50;
        let spawnY = 50;
        
        const occupiedCoords = new Set(
          Object.values(state.layouts).map(l => `${l.x},${l.y}`)
        );

        const emptyDesk = MAP_DESKS.find(d => !occupiedCoords.has(`${d.x},${d.y}`));
        if (emptyDesk) {
          spawnX = emptyDesk.x;
          spawnY = emptyDesk.y;
        } else {
          // Fallback: slightly offset from center
          spawnX = 50 + (Object.keys(state.layouts).length % 5) * 2;
          spawnY = 50 + (Object.keys(state.layouts).length % 5) * 2;
        }

        const zone = getZoneForPosition(spawnX, spawnY);

        set((state) => ({
          definitions: {
            ...state.definitions,
            [id]: { ...def, id }
          },
          layouts: {
            ...state.layouts,
            [id]: { agentId: id, x: spawnX, y: spawnY, zone }
          },
          operational: {
            ...state.operational,
            [id]: { 
              agentId: id, 
              status: 'inactive', 
              metrics: { cpu: 0, ram: 0, tasks: 0, uptime: '0m' }, 
              lastActive: 'Never' 
            }
          }
        }));

        get().recordTelemetry({ type: 'AGENT_CREATED', agentId: id });
      },

      updateAgent: (id, def) => {
        set((state) => ({
          definitions: {
            ...state.definitions,
            [id]: { ...state.definitions[id], ...def }
          }
        }));
        get().recordTelemetry({ type: 'AGENT_UPDATED', agentId: id });
      },

      removeAgent: (id) => {
        const state = get();
        const agentName = state.definitions[id]?.name || 'Desconocido';

        set((state) => {
          const { [id]: _def, ...newDefinitions } = state.definitions;
          const { [id]: _lay, ...newLayouts } = state.layouts;
          const { [id]: _op, ...newOperational } = state.operational;

          return {
            definitions: newDefinitions,
            layouts: newLayouts,
            operational: newOperational,
            selectedAgentId: state.selectedAgentId === id ? null : state.selectedAgentId,
            isAgentModalOpen: state.editingAgentId === id ? false : state.isAgentModalOpen,
            editingAgentId: state.editingAgentId === id ? null : state.editingAgentId,
            isDeleteModalOpen: false,
            deletingAgentId: null,
          };
        });

        get().recordTelemetry({ type: 'AGENT_DELETED', agentId: id, agentName });
      },

      updateAgentStatus: (id, status) => {
        set((state) => ({
          operational: {
            ...state.operational,
            [id]: { ...state.operational[id], status }
          }
        }));
        
        get().recordTelemetry({ type: 'STATUS_CHANGE', agentId: id, status });
      },

      updateAgentLocation: (id, x, y) => {
        const state = get();
        
        // Anti-collision check
        const isOccupied = Object.values(state.layouts).some(
          l => l.agentId !== id && l.x === x && l.y === y
        );
        
        if (isOccupied) {
          get().recordTelemetry({ type: 'COLLISION_DETECTED', agentId: id });
          return false; // Reject the move
        }

        const newZone = getZoneForPosition(x, y);
        const oldZone = state.layouts[id]?.zone;
        
        set((state) => ({
          layouts: {
            ...state.layouts,
            [id]: { ...state.layouts[id], x, y, zone: newZone }
          }
        }));

        if (oldZone !== newZone) {
          // Delay log slightly to avoid blocking the render cycle during drag
          setTimeout(() => {
            get().recordTelemetry({ type: 'LOCATION_CHANGE', agentId: id, zone: newZone });
          }, 0);
        }

        return true; // Move successful
      },
      
      recordTelemetry: (event) => set((state) => {
        let level: LogEntry['level'] = 'info';
        let message = '';
        let agentId = 'agentId' in event ? event.agentId : undefined;

        switch (event.type) {
          case 'SYSTEM_BOOT':
            message = event.message;
            break;
          case 'STATUS_CHANGE':
            level = event.status === 'error' ? 'error' : event.status === 'alert' ? 'warn' : event.status === 'active' ? 'success' : 'info';
            message = `Estado cambiado a ${event.status.toUpperCase()}`;
            break;
          case 'LOCATION_CHANGE':
            message = `Reubicado a sector: ${event.zone}`;
            break;
          case 'COLLISION_DETECTED':
            level = 'warn';
            message = `Reubicación fallida: Posición ocupada`;
            break;
          case 'AGENT_CREATED':
            level = 'success';
            message = `Nueva entidad registrada en el sistema`;
            break;
          case 'AGENT_UPDATED':
            message = `Parámetros de entidad actualizados`;
            break;
          case 'AGENT_DELETED':
            level = 'warn';
            message = `Entidad '${event.agentName}' dada de baja del sistema`;
            break;
        }

        const newLog: LogEntry = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toISOString().split('T')[1].slice(0, 8),
          level,
          agentId,
          message
        };
        
        return { logs: [...state.logs.slice(-49), newLog] };
      }),
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'mission-control-storage-v3',
      // Only persist workspace configuration. Runtime state resets on load.
      partialize: (state) => ({ 
        viewMode: state.viewMode,
        definitions: state.definitions,
        layouts: state.layouts
      }),
    }
  )
);



