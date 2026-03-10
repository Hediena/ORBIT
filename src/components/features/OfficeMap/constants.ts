export const MAP_ZONES = [
  { id: 'z1', name: 'Mando Central', x: 50, y: 20, w: 24, h: 16, type: 'main' },
  { id: 'z2', name: 'Desarrollo', x: 27.5, y: 50, w: 35, h: 32, type: 'standard' },
  { id: 'z3', name: 'Operaciones', x: 80, y: 50, w: 16, h: 32, type: 'standard' },
  { id: 'z4', name: 'Infraestructura', x: 57.5, y: 80, w: 30, h: 16, type: 'standard' },
];

export const MAP_DESKS = [
  // Desarrollo
  { id: 'd1', x: 20, y: 40, w: 12, h: 8 },
  { id: 'd2', x: 35, y: 40, w: 12, h: 8 },
  { id: 'd3', x: 20, y: 60, w: 12, h: 8 },
  // Operaciones
  { id: 'd4', x: 80, y: 40, w: 12, h: 8 },
  { id: 'd5', x: 80, y: 60, w: 12, h: 8 },
  // Mando Central
  { id: 'd6', x: 50, y: 20, w: 16, h: 10, type: 'main' },
  // Infraestructura
  { id: 'd7', x: 50, y: 80, w: 12, h: 8 },
  { id: 'd8', x: 65, y: 80, w: 12, h: 8 },
];

// Helper to determine which zone a coordinate belongs to
export function getZoneForPosition(x: number, y: number): string {
  for (const zone of MAP_ZONES) {
    const left = zone.x - zone.w / 2;
    const right = zone.x + zone.w / 2;
    const top = zone.y - zone.h / 2;
    const bottom = zone.y + zone.h / 2;
    
    if (x >= left && x <= right && y >= top && y <= bottom) {
      return zone.name;
    }
  }
  return 'Sector Desconocido';
}
