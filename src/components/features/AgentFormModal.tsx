import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useMissionControlStore } from '../../store/useMissionControlStore';
import { ICON_REGISTRY } from '../ui/IconRegistry';
import { AgentIcon } from '../ui/AgentIcon';

export const AgentFormModal = () => {
  const isAgentModalOpen = useMissionControlStore(s => s.isAgentModalOpen);
  const editingAgentId = useMissionControlStore(s => s.editingAgentId);
  const closeAgentModal = useMissionControlStore(s => s.closeAgentModal);
  const addAgent = useMissionControlStore(s => s.addAgent);
  const updateAgent = useMissionControlStore(s => s.updateAgent);
  const definitions = useMissionControlStore(s => s.definitions);

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    description: '',
    icon: 'User'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isAgentModalOpen) {
      if (editingAgentId && definitions[editingAgentId]) {
        const def = definitions[editingAgentId];
        setFormData({
          name: def.name,
          role: def.role,
          description: def.description,
          icon: def.icon
        });
      } else {
        setFormData({
          name: '',
          role: '',
          description: '',
          icon: 'User'
        });
      }
      setErrors({});
    }
  }, [isAgentModalOpen, editingAgentId, definitions]);

  if (!isAgentModalOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'El nombre es obligatorio';
    if (!formData.role.trim()) newErrors.role = 'El rol es obligatorio';
    if (!formData.description.trim()) newErrors.description = 'La descripción es obligatoria';
    if (!ICON_REGISTRY[formData.icon]) newErrors.icon = 'Icono inválido';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingAgentId) {
      updateAgent(editingAgentId, {
        name: formData.name.trim(),
        role: formData.role.trim(),
        description: formData.description.trim(),
        icon: formData.icon
      });
    } else {
      addAgent({
        name: formData.name.trim(),
        role: formData.role.trim(),
        description: formData.description.trim(),
        icon: formData.icon
      });
    }
    closeAgentModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-slate-900/50">
          <h2 className="text-lg font-medium text-slate-200">
            {editingAgentId ? 'Editar Agente' : 'Registrar Nuevo Agente'}
          </h2>
          <button 
            onClick={closeAgentModal}
            className="text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 flex-1 overflow-y-auto">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">Nombre</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
              placeholder="Ej. Auditor Técnico"
            />
            {errors.name && <p className="text-rose-400 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">Rol / Función</label>
            <input 
              type="text" 
              value={formData.role}
              onChange={e => setFormData({...formData, role: e.target.value})}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
              placeholder="Ej. Análisis de Código"
            />
            {errors.role && <p className="text-rose-400 text-xs mt-1">{errors.role}</p>}
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">Descripción</label>
            <textarea 
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none h-24"
              placeholder="Describe las responsabilidades del agente..."
            />
            {errors.description && <p className="text-rose-400 text-xs mt-1">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-2">Icono Identificativo</label>
            <div className="grid grid-cols-6 gap-2">
              {Object.keys(ICON_REGISTRY).map(iconName => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setFormData({...formData, icon: iconName})}
                  className={`p-2 rounded-lg flex items-center justify-center transition-all ${
                    formData.icon === iconName 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                      : 'bg-slate-950 text-slate-400 border border-white/5 hover:bg-white/5 hover:text-slate-300'
                  }`}
                >
                  <AgentIcon name={iconName} className="w-5 h-5" />
                </button>
              ))}
            </div>
            {errors.icon && <p className="text-rose-400 text-xs mt-1">{errors.icon}</p>}
          </div>
        </form>

        <div className="p-6 border-t border-white/5 bg-slate-900/50 flex justify-end gap-3">
          <button
            type="button"
            onClick={closeAgentModal}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors shadow-lg shadow-emerald-900/20"
          >
            {editingAgentId ? 'Guardar Cambios' : 'Registrar Agente'}
          </button>
        </div>
      </div>
    </div>
  );
};
