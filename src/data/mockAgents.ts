import { AgentDefinition, AgentLayout, AgentOperational } from '../types';

export const MOCK_DEFINITIONS: Record<string, AgentDefinition> = {
  a1: { id: 'a1', name: 'Director Operativo', role: 'Coordinador Principal', description: 'Supervisa la cola global de tareas y balancea cargas entre agentes subordinados.', icon: 'User' },
  a2: { id: 'a2', name: 'Auditor Técnico', role: 'Análisis de Código', description: 'Revisa PRs, ejecuta linters y detecta vulnerabilidades en tiempo real.', icon: 'ShieldAlert' },
  a3: { id: 'a3', name: 'Constructor', role: 'CI/CD Pipeline', description: 'Empaqueta y despliega artefactos a los entornos de staging y producción.', icon: 'HardDrive' },
  a4: { id: 'a4', name: 'GitHub Control', role: 'Gestión de Repos', description: 'Sincroniza issues, gestiona ramas y automatiza respuestas a issues comunes.', icon: 'Database' },
  a5: { id: 'a5', name: 'Métricas Core', role: 'Analítica', description: 'Agrega telemetría de todos los sistemas. Alerta por alto consumo de RAM detectada.', icon: 'Activity' },
  a6: { id: 'a6', name: 'Comunicaciones', role: 'Notificaciones', description: 'Enruta mensajes a Slack, Email y SMS según la criticidad del evento.', icon: 'MessageSquare' },
  a7: { id: 'a7', name: 'Automatizaciones', role: 'Cron Jobs', description: 'Ejecuta tareas programadas. Fallo crítico en el último ciclo de backup.', icon: 'Settings' },
  a8: { id: 'a8', name: 'Logs Engine', role: 'Ingesta de Datos', description: 'Procesa y almacena flujos de logs de todos los contenedores.', icon: 'Terminal' }
};

export const MOCK_LAYOUTS: Record<string, AgentLayout> = {
  a1: { agentId: 'a1', x: 50, y: 20, zone: 'Mando Central' },
  a2: { agentId: 'a2', x: 20, y: 40, zone: 'Desarrollo' },
  a3: { agentId: 'a3', x: 35, y: 40, zone: 'Desarrollo' },
  a4: { agentId: 'a4', x: 20, y: 60, zone: 'Desarrollo' },
  a5: { agentId: 'a5', x: 80, y: 40, zone: 'Operaciones' },
  a6: { agentId: 'a6', x: 80, y: 60, zone: 'Operaciones' },
  a7: { agentId: 'a7', x: 50, y: 80, zone: 'Infraestructura' },
  a8: { agentId: 'a8', x: 65, y: 80, zone: 'Infraestructura' }
};

export const MOCK_OPERATIONAL: Record<string, AgentOperational> = {
  a1: { agentId: 'a1', status: 'active', metrics: { cpu: 12, ram: 45, tasks: 124, uptime: '14d 2h' }, lastActive: 'Just now' },
  a2: { agentId: 'a2', status: 'processing', metrics: { cpu: 88, ram: 72, tasks: 3, uptime: '5d 12h' }, lastActive: '2s ago' },
  a3: { agentId: 'a3', status: 'inactive', metrics: { cpu: 2, ram: 15, tasks: 0, uptime: '30d 1h' }, lastActive: '1h ago' },
  a4: { agentId: 'a4', status: 'active', metrics: { cpu: 5, ram: 22, tasks: 12, uptime: '14d 2h' }, lastActive: '1m ago' },
  a5: { agentId: 'a5', status: 'alert', metrics: { cpu: 95, ram: 90, tasks: 450, uptime: '2d 4h' }, lastActive: 'Just now' },
  a6: { agentId: 'a6', status: 'active', metrics: { cpu: 8, ram: 12, tasks: 5, uptime: '14d 2h' }, lastActive: '5s ago' },
  a7: { agentId: 'a7', status: 'error', metrics: { cpu: 0, ram: 0, tasks: 0, uptime: '0m' }, lastActive: '10m ago' },
  a8: { agentId: 'a8', status: 'processing', metrics: { cpu: 45, ram: 60, tasks: 1200, uptime: '14d 2h' }, lastActive: 'Just now' }
};


