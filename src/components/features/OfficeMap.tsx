import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useMissionControlStore } from '../../store/useMissionControlStore';
import { MapBackground } from './OfficeMap/MapBackground';
import { AgentNode } from './OfficeMap/AgentNode';
import { Maximize2 } from 'lucide-react';

export const OfficeMap = () => {
  const definitions = useMissionControlStore(s => s.definitions);
  const selectedAgentId = useMissionControlStore(s => s.selectedAgentId);
  const setSelectedAgentId = useMissionControlStore(s => s.setSelectedAgentId);
  const containerRef = useRef<HTMLDivElement>(null);

  // Pan & Zoom State
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const isPanning = useRef(false);
  const startPanPos = useRef({ x: 0, y: 0 });

  // Helper to clamp values
  const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

  // Handle Wheel Zoom
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      
      const zoomSensitivity = 0.0015;
      const delta = -e.deltaY * zoomSensitivity;
      const newScale = clamp(transform.scale * Math.exp(delta), 0.3, 3);

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const scaleRatio = newScale / transform.scale;
      let newX = mouseX - (mouseX - transform.x) * scaleRatio;
      let newY = mouseY - (mouseY - transform.y) * scaleRatio;

      // Spatial Governance: Prevent zooming completely out of bounds
      const boundX = rect.width * 0.8;
      const boundY = rect.height * 0.8;
      newX = clamp(newX, -boundX * newScale, boundX);
      newY = clamp(newY, -boundY * newScale, boundY);

      setTransform({ x: newX, y: newY, scale: newScale });
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [transform]);

  // Handle Panning
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    isPanning.current = true;
    startPanPos.current = { x: e.clientX - transform.x, y: e.clientY - transform.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, [transform.x, transform.y]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isPanning.current || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    // Allow panning up to 80% of the container size out of view
    const boundX = rect.width * 0.8;
    const boundY = rect.height * 0.8;

    const rawX = e.clientX - startPanPos.current.x;
    const rawY = e.clientY - startPanPos.current.y;

    setTransform(prev => ({
      ...prev,
      x: clamp(rawX, -boundX * prev.scale, boundX),
      y: clamp(rawY, -boundY * prev.scale, boundY)
    }));
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    isPanning.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  }, []);

  const resetView = () => setTransform({ x: 0, y: 0, scale: 1 });

  return (
    <div className="flex-1 relative bg-[#0B1120] overflow-hidden flex items-center justify-center p-8">
      {/* Blueprint Grid Background (Static) */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      {/* Reset View Button */}
      <button 
        onClick={resetView}
        className="absolute top-4 right-4 z-20 p-2 bg-slate-900/80 border border-white/10 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shadow-xl backdrop-blur-md"
        title="Reset View"
      >
        <Maximize2 className="w-4 h-4" />
      </button>

      {/* Interactive Map Container */}
      <div 
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full max-w-5xl aspect-[16/9] bg-slate-900/60 border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md cursor-grab active:cursor-grabbing"
      >
        {/* Transform Layer */}
        <div 
          className="absolute inset-0 origin-top-left will-change-transform"
          style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})` }}
        >
          {/* Static Background (Zones & Desks) */}
          <MapBackground />

          {/* Dynamic Agents */}
          {Object.keys(definitions).map(id => (
            <AgentNode 
              key={id}
              agentId={id}
              isSelected={selectedAgentId === id}
              onSelect={() => setSelectedAgentId(id)}
              mapScale={transform.scale}
            />
          ))}
        </div>
      </div>
    </div>
  );
};


