import React, { useRef, useState, useCallback } from 'react';
import { useMissionControlStore } from '../../../store/useMissionControlStore';
import { useAgentDirectory } from '../../../hooks/useAgentDirectory';
import { cn, STATUS_COLORS, STATUS_DOT_COLORS } from '../../../utils/styles';
import { AgentIcon } from '../../ui/AgentIcon';

interface AgentNodeProps {
  agentId: string;
  isSelected: boolean;
  onSelect: () => void;
  mapScale: number;
}

export const AgentNode = React.memo(({ agentId, isSelected, onSelect, mapScale }: AgentNodeProps) => {
  const def = useMissionControlStore(s => s.definitions[agentId]);
  const layout = useMissionControlStore(s => s.layouts[agentId]);
  const op = useMissionControlStore(s => s.operational[agentId]);
  const updateAgentLocation = useMissionControlStore(s => s.updateAgentLocation);
  const { filteredIds } = useAgentDirectory();
  
  const isFilteredOut = !filteredIds.has(agentId);
  
  const [isDragging, setIsDragging] = useState(false);
  const [localPos, setLocalPos] = useState({ x: layout?.x || 0, y: layout?.y || 0 });
  const dragStartPos = useRef({ x: 0, y: 0 });
  const agentStartPos = useRef({ x: 0, y: 0 });

  // Sync local pos if external changes happen (and not dragging)
  React.useEffect(() => {
    if (!isDragging && layout) {
      setLocalPos({ x: layout.x, y: layout.y });
    }
  }, [layout?.x, layout?.y, isDragging]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.stopPropagation(); // Prevent map panning
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    onSelect();
    
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    agentStartPos.current = { x: localPos.x, y: localPos.y };
  }, [localPos.x, localPos.y, onSelect]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    e.stopPropagation();

    // Calculate delta in pixels
    const deltaX = e.clientX - dragStartPos.current.x;
    const deltaY = e.clientY - dragStartPos.current.y;

    const parent = (e.currentTarget as HTMLElement).parentElement;
    if (!parent) return;
    
    const rect = parent.getBoundingClientRect();
    const adjustedDeltaX = deltaX / mapScale;
    const adjustedDeltaY = deltaY / mapScale;

    const percentX = (adjustedDeltaX / rect.width) * 100;
    const percentY = (adjustedDeltaY / rect.height) * 100;

    let newX = agentStartPos.current.x + percentX;
    let newY = agentStartPos.current.y + percentY;

    // Clamp to 0-100%
    newX = Math.max(0, Math.min(100, newX));
    newY = Math.max(0, Math.min(100, newY));

    setLocalPos({ x: newX, y: newY });
  }, [isDragging, mapScale]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    e.stopPropagation();
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);

    // Snap to nearest 2% grid to maintain tactical alignment
    const snappedX = Math.round(localPos.x / 2) * 2;
    const snappedY = Math.round(localPos.y / 2) * 2;
    
    const success = updateAgentLocation(agentId, snappedX, snappedY);
    
    if (success) {
      setLocalPos({ x: snappedX, y: snappedY });
    } else {
      // Snap-back to original position if collision detected
      setLocalPos({ x: agentStartPos.current.x, y: agentStartPos.current.y });
    }
  }, [isDragging, localPos.x, localPos.y, agentId, updateAgentLocation]);

  if (!def || !layout || !op) return null;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "absolute group transform -translate-x-1/2 -translate-y-1/2 transition-all ease-out cursor-grab active:cursor-grabbing",
        isSelected ? "z-30 scale-110" : "z-10 hover:z-20",
        isDragging ? "duration-0 z-40 scale-110 shadow-2xl" : "duration-300",
        isFilteredOut && !isSelected && "opacity-20 grayscale pointer-events-none"
      )}
      style={{ left: `${localPos.x}%`, top: `${localPos.y}%` }}
    >
      {/* Tooltip */}
      <div className={cn(
        "absolute -top-14 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 text-white text-xs px-3 py-2 rounded-md shadow-xl transition-opacity whitespace-nowrap pointer-events-none flex flex-col items-center gap-1 z-30",
        isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"
      )}>
        <span className="font-medium">{def.name}</span>
        <span className={cn("text-[10px] uppercase font-mono tracking-wider", STATUS_COLORS[op.status].split(' ')[0])}>{op.status}</span>
      </div>

      {/* Node Avatar */}
      <div className={cn(
        "relative w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all shadow-lg backdrop-blur-sm",
        STATUS_COLORS[op.status],
        isSelected || isDragging ? "ring-4 ring-white/10 shadow-2xl" : "shadow-black/50",
        isDragging && "opacity-90"
      )}>
        <AgentIcon name={def.icon} className="w-5 h-5" />
        
        {/* Status Indicator */}
        <div className={cn(
          "absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full border-2 border-[#0B1120]",
          STATUS_DOT_COLORS[op.status]
        )} />

        {/* Processing Ring */}
        {op.status === 'processing' && (
          <div className="absolute inset-0 rounded-xl border-2 border-amber-400/50 border-t-transparent animate-spin" />
        )}
      </div>
    </div>
  );
});

