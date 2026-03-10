import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, AlertCircle, CheckCircle2, ChevronRight, Clock, 
  Cpu, Database, HardDrive, LayoutGrid, LayoutTemplate, 
  Map as MapIcon, Maximize2, MessageSquare, Play, 
  RefreshCw, Search, Server, Settings, ShieldAlert, 
  Terminal, User, X, Zap
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** --- UTILS --- */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** --- TYPES --- */
type AgentStatus = 'active' | 'inactive' | 'processing' | 'alert' | 'error' | 'disconnected';

interface Agent {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  location: { x: number; y: number; zone: string };
  metrics: { cpu: number; ram: number; tasks: number; uptime: string };
  lastActive: string;
  description: string;
  icon: React.ElementType;
}

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  agentId?: string;
  message: string;
}

/** --- MOCK DATA --- */
const MOCK_AGENTS: Agent[] = [
  {
    id: 'a1', name: 'Director Operativo', role: 'Coordinador Principal', status: 'active',
    location: { x: 50, y: 20, zone: 'Mando Central' },
    metrics: { cpu: 12, ram: 45, tasks: 124, uptime: '14d 2h' },
    lastActive: 'Just now', description: 'Supervisa la cola global de tareas y balancea cargas entre agentes subordinados.',
    icon: User
  },
  {
    id: 'a2', name: 'Auditor Técnico', role: 'Análisis de Código', status: 'processing',
    location: { x: 20, y: 40, zone: 'Desarrollo' },
    metrics: { cpu: 88, ram: 72, tasks: 3, uptime: '5d 12h' },
    lastActive: '2s ago', description: 'Revisa PRs, ejecuta linters y detecta vulnerabilidades en tiempo real.',
    icon: ShieldAlert
  },
  {
    id: 'a3', name: 'Constructor', role: 'CI/CD Pipeline', status: 'inactive',
    location: { x: 35, y: 40, zone: 'Desarrollo' },
    metrics: { cpu: 2, ram: 15, tasks: 0, uptime: '30d 1h' },
    lastActive: '1h ago', description: 'Empaqueta y despliega artefactos a los entornos de staging y producción.',
    icon: HardDrive
  },
  {
    id: 'a4', name: 'GitHub Control', role: 'Gestión de Repos', status: 'active',
    location: { x: 20, y: 60, zone: 'Desarrollo' },
    metrics: { cpu: 5, ram: 22, tasks: 12, uptime: '14d 2h' },
    lastActive: '1m ago', description: 'Sincroniza issues, gestiona ramas y automatiza respuestas a issues comunes.',
    icon: Database
  },
  {
    id: 'a5', name: 'Métricas Core', role: 'Analítica', status: 'alert',
    location: { x: 80, y: 40, zone: 'Operaciones' },
    metrics: { cpu: 95, ram: 90, tasks: 450, uptime: '2d 4h' },
    lastActive: 'Just now', description: 'Agrega telemetría de todos los sistemas. Alerta por alto consumo de RAM detectada.',
    icon: Activity
  },
  {
    id: 'a6', name: 'Comunicaciones', role: 'Notificaciones', status: 'active',
    location: { x: 80, y: 60, zone: 'Operaciones' },
    metrics: { cpu: 8, ram: 12, tasks: 5, uptime: '14d 2h' },
    lastActive: '5s ago', description: 'Enruta mensajes a Slack, Email y SMS según la criticidad del evento.',
    icon: MessageSquare
  },
  {
    id: 'a7', name: 'Automatizaciones', role: 'Cron Jobs', status: 'error',
    location: { x: 50, y: 80, zone: 'Infraestructura' },
    metrics: { cpu: 0, ram: 0, tasks: 0, uptime: '0m' },
    lastActive: '10m ago', description: 'Ejecuta tareas programadas. Fallo crítico en el último ciclo de backup.',
    icon: Settings
  },
  {
    id: 'a8', name: 'Logs Engine', role: 'Ingesta de Datos', status: 'processing',
    location: { x: 65, y: 80, zone: 'Infraestructura' },
    metrics: { cpu: 45, ram: 60, tasks: 1200, uptime: '14d 2h' },
    lastActive: 'Just now', description: 'Procesa y almacena flujos de logs de todos los contenedores.',
    icon: Terminal
  }
];

const STATUS_COLORS: Record<AgentStatus, string> = {
  active: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  inactive: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
  processing: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  alert: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
  error: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
  disconnected: 'text-slate-600 bg-slate-800 border-slate-700',
};

const STATUS_DOT_COLORS: Record<AgentStatus, string> = {
  active: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]',
  inactive: 'bg-slate-400',
  processing: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse',
  alert: 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]',
  error: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)] animate-ping',
  disconnected: 'bg-slate-600',
};

/** --- COMPONENTS --- */

// 1. GLOBAL HEADER
const GlobalHeader = ({ viewMode, setViewMode }: { viewMode: 'map' | 'grid', setViewMode: (v: 'map' | 'grid') => void }) => (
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

// 2. SIDEBAR
const Sidebar = ({ agents, selectedAgent, onSelectAgent }: { agents: Agent[], selectedAgent: Agent | null, onSelectAgent: (a: Agent) => void }) => {
  const [search, setSearch] = useState('');
  const filtered = agents.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.role.toLowerCase().includes(search.toLowerCase()));

  return (
    <aside className="w-72 border-r border-white/5 bg-slate-950/50 flex flex-col shrink-0 z-10">
      <div className="p-4 border-b border-white/5">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Buscar agente..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {filtered.map(agent => (
          <button
            key={agent.id}
            onClick={() => onSelectAgent(agent)}
            className={cn(
              "w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-all group",
              selectedAgent?.id === agent.id 
                ? "bg-slate-800/80 border border-white/10 shadow-sm" 
                : "hover:bg-slate-900/50 border border-transparent"
            )}
          >
            <div className="relative shrink-0">
              <div className={cn("w-8 h-8 rounded-md flex items-center justify-center border", STATUS_COLORS[agent.status])}>
                <agent.icon className="w-4 h-4" />
              </div>
              <div className={cn("absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-950", STATUS_DOT_COLORS[agent.status])} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-slate-200 truncate group-hover:text-white transition-colors">{agent.name}</div>
              <div className="text-xs text-slate-500 truncate">{agent.role}</div>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
};

// 3. OFFICE MAP (The core visual piece)
const OfficeMap = ({ agents, selectedAgent, onSelectAgent }: { agents: Agent[], selectedAgent: Agent | null, onSelectAgent: (a: Agent) => void }) => {
  // Static "desks" to give the map context
  const desks = [
    { id: 'd1', x: 20, y: 40, w: 10, h: 6 },
    { id: 'd2', x: 35, y: 40, w: 10, h: 6 },
    { id: 'd3', x: 20, y: 60, w: 10, h: 6 },
    { id: 'd4', x: 80, y: 40, w: 10, h: 6 },
    { id: 'd5', x: 80, y: 60, w: 10, h: 6 },
    { id: 'd6', x: 50, y: 20, w: 14, h: 8, type: 'main' },
    { id: 'd7', x: 50, y: 80, w: 10, h: 6 },
    { id: 'd8', x: 65, y: 80, w: 10, h: 6 },
  ];

  return (
    <div className="flex-1 relative bg-[#0B1120] overflow-hidden flex items-center justify-center p-8">
      {/* Blueprint Grid Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      {/* Map Container */}
      <div className="relative w-full max-w-5xl aspect-[16/9] bg-slate-900/40 border border-white/5 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
        
        {/* Floor Plan Elements (Desks/Zones) */}
        {desks.map(desk => (
          <div 
            key={desk.id}
            className={cn(
              "absolute rounded border border-white/10 bg-slate-800/30",
              desk.type === 'main' ? "border-emerald-500/20 bg-emerald-950/20" : ""
            )}
            style={{ 
              left: `${desk.x}%`, top: `${desk.y}%`, 
              width: `${desk.w}%`, height: `${desk.h}%`,
              transform: 'translate(-50%, -50%)'
            }}
          />
        ))}

        {/* Zone Labels */}
        <div className="absolute top-4 left-4 text-xs font-mono text-slate-600 tracking-widest uppercase">Sector Alpha</div>
        <div className="absolute bottom-4 right-4 text-xs font-mono text-slate-600 tracking-widest uppercase">Sector Omega</div>

        {/* Agents */}
        {agents.map(agent => {
          const isSelected = selectedAgent?.id === agent.id;
          return (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              className={cn(
                "absolute group transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out hover:scale-110 hover:z-10",
                isSelected ? "z-20 scale-110" : "z-0"
              )}
              style={{ left: `${agent.location.x}%`, top: `${agent.location.y}%` }}
            >
              {/* Tooltip */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 text-white text-xs px-3 py-1.5 rounded-md shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none flex flex-col items-center gap-1">
                <span className="font-medium">{agent.name}</span>
                <span className={cn("text-[10px] uppercase font-mono", STATUS_COLORS[agent.status].split(' ')[0])}>{agent.status}</span>
              </div>

              {/* Node Avatar */}
              <div className={cn(
                "relative w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all shadow-lg",
                STATUS_COLORS[agent.status],
                isSelected ? "ring-4 ring-white/10 shadow-2xl" : "shadow-black/50"
              )}>
                <agent.icon className="w-5 h-5" />
                
                {/* Status Indicator */}
                <div className={cn(
                  "absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full border-2 border-[#0B1120]",
                  STATUS_DOT_COLORS[agent.status]
                )} />

                {/* Processing Ring */}
                {agent.status === 'processing' && (
                  <div className="absolute inset-0 rounded-xl border-2 border-amber-400/50 border-t-transparent animate-spin" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// 4. ANALYTICAL GRID (Alternative View)
const AgentGrid = ({ agents, onSelectAgent }: { agents: Agent[], onSelectAgent: (a: Agent) => void }) => (
  <div className="flex-1 bg-[#0B1120] overflow-y-auto p-8 custom-scrollbar">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {agents.map(agent => (
        <button
          key={agent.id}
          onClick={() => onSelectAgent(agent)}
          className="text-left bg-slate-900/50 border border-white/5 hover:border-white/20 rounded-xl p-5 transition-all hover:bg-slate-800/50 group flex flex-col gap-4"
        >
          <div className="flex items-start justify-between">
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", STATUS_COLORS[agent.status])}>
              <agent.icon className="w-5 h-5" />
            </div>
            <div className={cn("px-2 py-1 rounded text-[10px] font-mono uppercase border", STATUS_COLORS[agent.status])}>
              {agent.status}
            </div>
          </div>
          
          <div>
            <h3 className="text-slate-200 font-medium group-hover:text-white transition-colors">{agent.name}</h3>
            <p className="text-slate-500 text-xs mt-1">{agent.role}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-auto pt-4 border-t border-white/5">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase font-mono">CPU</span>
              <span className="text-sm text-slate-300 font-mono">{agent.metrics.cpu}%</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase font-mono">RAM</span>
              <span className="text-sm text-slate-300 font-mono">{agent.metrics.ram}%</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  </div>
);

// 5. AGENT DETAIL PANEL (Slide-over)
const AgentPanel = ({ agent, onClose }: { agent: Agent | null, onClose: () => void }) => {
  if (!agent) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-30 transition-opacity" 
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="absolute right-0 top-0 bottom-0 w-96 bg-slate-950 border-l border-white/10 shadow-2xl z-40 flex flex-col animate-in slide-in-from-right-full duration-200 ease-out">
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-start justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border", STATUS_COLORS[agent.status])}>
              <agent.icon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{agent.name}</h2>
              <p className="text-sm text-slate-400">{agent.role}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* Status & Location */}
          <div className="flex gap-4">
            <div className="flex-1 bg-slate-900 rounded-lg p-3 border border-white/5">
              <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Estado Actual</div>
              <div className={cn("text-sm font-medium flex items-center gap-2", STATUS_COLORS[agent.status].split(' ')[0])}>
                <div className={cn("w-2 h-2 rounded-full", STATUS_DOT_COLORS[agent.status])} />
                <span className="uppercase tracking-wider">{agent.status}</span>
              </div>
            </div>
            <div className="flex-1 bg-slate-900 rounded-lg p-3 border border-white/5">
              <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Ubicación</div>
              <div className="text-sm text-slate-300 font-medium">{agent.location.zone}</div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-mono text-slate-500 uppercase mb-2">Descripción Funcional</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{agent.description}</p>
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
                  <span className="text-slate-200 font-mono">{agent.metrics.cpu}%</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${agent.metrics.cpu}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Memory (RAM)</span>
                  <span className="text-slate-200 font-mono">{agent.metrics.ram}%</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${agent.metrics.ram}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-900 p-3 rounded-lg border border-white/5">
                  <div className="text-[10px] text-slate-500 uppercase font-mono">Tareas Activas</div>
                  <div className="text-xl text-slate-200 font-mono mt-1">{agent.metrics.tasks}</div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-white/5">
                  <div className="text-[10px] text-slate-500 uppercase font-mono">Uptime</div>
                  <div className="text-xl text-slate-200 font-mono mt-1">{agent.metrics.uptime}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className="text-xs font-mono text-slate-500 uppercase mb-3">Acciones Rápidas</h3>
            <div className="grid grid-cols-2 gap-2">
              <button className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-lg text-sm transition-colors border border-white/5">
                <Play className="w-4 h-4" /> Iniciar
              </button>
              <button className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-lg text-sm transition-colors border border-white/5">
                <RefreshCw className="w-4 h-4" /> Reiniciar
              </button>
              <button className="col-span-2 flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 py-2 rounded-lg text-sm transition-colors border border-emerald-500/20 mt-2">
                <Terminal className="w-4 h-4" /> Abrir Consola Completa
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// 6. BOTTOM LOG CONSOLE
const LogConsole = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Simulate incoming logs
  useEffect(() => {
    const messages = [
      "Sincronizando estado con nodo central...",
      "Ejecutando rutina de limpieza de memoria.",
      "Conexión establecida con base de datos secundaria.",
      "Analizando payload entrante (24kb).",
      "Esperando respuesta del servicio externo...",
      "Latencia de red estable (45ms)."
    ];
    const levels: LogEntry['level'][] = ['info', 'info', 'info', 'success', 'warn'];

    const interval = setInterval(() => {
      const newLog: LogEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString().split('T')[1].slice(0, 8),
        level: levels[Math.floor(Math.random() * levels.length)],
        message: messages[Math.floor(Math.random() * messages.length)],
        agentId: MOCK_AGENTS[Math.floor(Math.random() * MOCK_AGENTS.length)].id
      };
      
      setLogs(prev => [...prev.slice(-49), newLog]); // Keep last 50
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLevelColor = (level: string) => {
    switch(level) {
      case 'error': return 'text-rose-400';
      case 'warn': return 'text-amber-400';
      case 'success': return 'text-emerald-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="h-48 border-t border-white/5 bg-slate-950 flex flex-col shrink-0 z-10">
      <div className="h-8 border-b border-white/5 flex items-center px-4 bg-slate-900/50">
        <span className="text-xs font-mono text-slate-500 uppercase flex items-center gap-2">
          <Terminal className="w-3 h-3" /> System Telemetry
        </span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1.5 custom-scrollbar">
        {logs.length === 0 && <div className="text-slate-600">Esperando eventos...</div>}
        {logs.map(log => {
          const agent = MOCK_AGENTS.find(a => a.id === log.agentId);
          return (
            <div key={log.id} className="flex gap-3 hover:bg-white/5 px-2 py-0.5 rounded transition-colors">
              <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
              <span className={cn("shrink-0 uppercase w-12", getLevelColor(log.level))}>{log.level}</span>
              {agent && <span className="text-slate-500 shrink-0">[{agent.name}]</span>}
              <span className="text-slate-300">{log.message}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** --- MAIN APP --- */
export default function App() {
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('map');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  // Handle escape key to close panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAgent(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-950 text-slate-200 selection:bg-emerald-500/30">
      <GlobalHeader viewMode={viewMode} setViewMode={setViewMode} />
      
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar 
          agents={MOCK_AGENTS} 
          selectedAgent={selectedAgent} 
          onSelectAgent={setSelectedAgent} 
        />
        
        <main className="flex-1 flex flex-col relative overflow-hidden">
          {viewMode === 'map' ? (
            <OfficeMap 
              agents={MOCK_AGENTS} 
              selectedAgent={selectedAgent} 
              onSelectAgent={setSelectedAgent} 
            />
          ) : (
            <AgentGrid 
              agents={MOCK_AGENTS} 
              onSelectAgent={setSelectedAgent} 
            />
          )}
          
          <LogConsole />
        </main>

        {/* Overlay Panel */}
        <AgentPanel 
          agent={selectedAgent} 
          onClose={() => setSelectedAgent(null)} 
        />
      </div>
    </div>
  );
}
