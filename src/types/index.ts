export type AgentStatus = 'active' | 'inactive' | 'processing' | 'alert' | 'error' | 'disconnected';

export interface AgentDefinition {
  id: string;
  name: string;
  role: string;
  description: string;
  icon: string;
}

export interface AgentLayout {
  agentId: string;
  x: number;
  y: number;
  zone: string;
}

export interface AgentOperational {
  agentId: string;
  status: AgentStatus;
  metrics: { cpu: number; ram: number; tasks: number; uptime: string };
  lastActive: string;
}

export type TelemetryEvent = 
  | { type: 'SYSTEM_BOOT'; message: string }
  | { type: 'STATUS_CHANGE'; agentId: string; status: AgentStatus }
  | { type: 'LOCATION_CHANGE'; agentId: string; zone: string }
  | { type: 'COLLISION_DETECTED'; agentId: string }
  | { type: 'AGENT_CREATED'; agentId: string }
  | { type: 'AGENT_UPDATED'; agentId: string }
  | { type: 'AGENT_DELETED'; agentId: string; agentName: string };

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  agentId?: string;
  message: string;
}


