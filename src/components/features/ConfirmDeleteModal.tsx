import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useMissionControlStore } from '../../store/useMissionControlStore';

export const ConfirmDeleteModal = () => {
  const isDeleteModalOpen = useMissionControlStore(s => s.isDeleteModalOpen);
  const deletingAgentId = useMissionControlStore(s => s.deletingAgentId);
  const closeDeleteModal = useMissionControlStore(s => s.closeDeleteModal);
  const removeAgent = useMissionControlStore(s => s.removeAgent);
  const definitions = useMissionControlStore(s => s.definitions);

  if (!isDeleteModalOpen || !deletingAgentId) return null;

  const agent = definitions[deletingAgentId];
  if (!agent) return null;

  const handleConfirm = () => {
    removeAgent(deletingAgentId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-rose-500/20 rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-rose-500/5">
          <div className="flex items-center gap-2 text-rose-400">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-lg font-medium">Confirmar Baja</h2>
          </div>
          <button
            onClick={closeDeleteModal}
            className="text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Estás a punto de dar de baja al agente <strong className="text-white">{agent.name}</strong> ({agent.role}).
          </p>
          <p className="text-sm text-slate-400 leading-relaxed">
            Esta acción eliminará permanentemente su definición, layout y datos operativos del sistema. No se puede deshacer.
          </p>
        </div>

        <div className="p-6 border-t border-white/5 bg-slate-900/50 flex justify-end gap-3">
          <button
            onClick={closeDeleteModal}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-sm font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors shadow-lg shadow-rose-900/20"
          >
            Confirmar Baja
          </button>
        </div>
      </div>
    </div>
  );
};
