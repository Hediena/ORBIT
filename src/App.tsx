import React, { useEffect } from 'react';
import { GlobalHeader } from './components/layout/GlobalHeader';
import { Sidebar } from './components/layout/Sidebar';
import { LogConsole } from './components/layout/LogConsole';
import { OfficeMap } from './components/features/OfficeMap';
import { AgentGrid } from './components/features/AgentGrid';
import { AgentPanel } from './components/features/AgentPanel';
import { AgentFormModal } from './components/features/AgentFormModal';
import { ConfirmDeleteModal } from './components/features/ConfirmDeleteModal';
import { useMissionControlStore } from './store/useMissionControlStore';

export default function App() {
  const viewMode = useMissionControlStore(s => s.viewMode);
  const setSelectedAgentId = useMissionControlStore(s => s.setSelectedAgentId);

  // Handle escape key to close panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAgentId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSelectedAgentId]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-950 text-slate-200 selection:bg-emerald-500/30">
      <GlobalHeader />
      
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar />
        
        <main className="flex-1 flex flex-col relative overflow-hidden">
          {viewMode === 'map' ? <OfficeMap /> : <AgentGrid />}
          <LogConsole />
        </main>

        <AgentPanel />
        <AgentFormModal />
        <ConfirmDeleteModal />
      </div>
    </div>
  );
}

