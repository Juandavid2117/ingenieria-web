import { useState } from 'react';
import { AlertTriangle, Plus, Search, Edit, Trash2, Shield, X, Info, Check } from 'lucide-react';
import { User } from '../App';
import { useAppContext, Risk } from '../AppContext';
import { risksApi } from '../../api';

interface RisksModuleProps { user: User; }

const LEVEL_CONFIG = {
  critical: { label: 'Crítico', badge: 'bg-purple-100 text-purple-700 border border-purple-200', dot: 'bg-purple-500' },
  high:     { label: 'Alto',    badge: 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]',  dot: 'bg-[#EF4444]' },
  medium:   { label: 'Medio',   badge: 'bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]',  dot: 'bg-[#F59E0B]' },
  low:      { label: 'Bajo',    badge: 'bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]',  dot: 'bg-[#22C55E]' },
};

const STATUS_CONFIG = {
  pending:     { label: 'Pendiente',  badge: 'bg-[#FFFBEB] text-[#D97706]' },
  'in-progress': { label: 'En Proceso', badge: 'bg-blue-50 text-blue-700' },
  mitigated:   { label: 'Mitigado',   badge: 'bg-[#F0FDF4] text-[#16A34A]' },
};

const PROB_LABELS = { low: 'Baja', medium: 'Media', high: 'Alta' };
const IMPACT_LABELS = { low: 'Bajo', medium: 'Medio', high: 'Alto' };

function calculateLevel(prob: string, impact: string): Risk['level'] {
  const score = { low: 1, medium: 2, high: 3 };
  const total = (score[prob as keyof typeof score] || 0) + (score[impact as keyof typeof score] || 0);
  if (total >= 6) return 'critical';
  if (total >= 5) return 'high';
  if (total >= 3) return 'medium';
  return 'low';
}

export function RisksModule({ user }: RisksModuleProps) {
  const canEdit = user.role === 'admin' || user.role === 'auditor';
  const { risks, setRisks } = useAppContext();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [editingRisk, setEditingRisk] = useState<Risk | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [newRisk, setNewRisk] = useState({ name: '', controlId: '', description: '', probability: 'medium' as Risk['probability'], impact: 'medium' as Risk['impact'], mitigationPlan: '' });

  const handleCreateRisk = async () => {
    if (newRisk.name && newRisk.description) {
      const payload: Risk = { id: crypto.randomUUID(), name: newRisk.name, controlId: newRisk.controlId, controlTitle: 'Control relacionado', probability: newRisk.probability, impact: newRisk.impact, level: calculateLevel(newRisk.probability, newRisk.impact), status: 'pending', description: newRisk.description, createdAt: new Date(), mitigationPlan: newRisk.mitigationPlan || undefined };
      try {
        const created = await risksApi.create(payload);
        setRisks([{ ...created, createdAt: new Date(created.createdAt) }, ...risks]);
      } catch (e) { console.error('Error creando riesgo:', e); }
      setNewRisk({ name: '', controlId: '', description: '', probability: 'medium', impact: 'medium', mitigationPlan: '' });
      setShowCreateForm(false);
    }
  };

  const handleEditSave = async () => {
    if (!editingRisk) return;
    const updated = { ...editingRisk, level: calculateLevel(editingRisk.probability, editingRisk.impact) };
    try {
      const saved = await risksApi.update(updated.id, updated);
      setRisks(risks.map((r) => r.id === saved.id ? { ...saved, createdAt: new Date(saved.createdAt) } : r));
    } catch (e) { console.error('Error actualizando riesgo:', e); }
    setEditingRisk(null);
  };

  const handleDelete = async (id: string) => {
    try {
      await risksApi.delete(id);
      setRisks(risks.filter((r) => r.id !== id));
    } catch (e) { console.error('Error eliminando riesgo:', e); }
    setDeleteConfirmId(null);
  };

  const filteredRisks = risks.filter((risk) => {
    const matchesSearch = risk.name.toLowerCase().includes(searchTerm.toLowerCase()) || risk.description.toLowerCase().includes(searchTerm.toLowerCase()) || risk.controlId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || risk.status === statusFilter;
    const matchesLevel = levelFilter === 'all' || risk.level === levelFilter;
    return matchesSearch && matchesStatus && matchesLevel;
  });

  const stats = { total: risks.length, critical: risks.filter((r) => r.level === 'critical').length, high: risks.filter((r) => r.level === 'high').length, pending: risks.filter((r) => r.status === 'pending').length, inProgress: risks.filter((r) => r.status === 'in-progress').length, mitigated: risks.filter((r) => r.status === 'mitigated').length };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl text-[#0F172A]">Gestión de Riesgos</h1>
          <p className="text-sm text-[#64748B] mt-1">Riesgos identificados en auditorías ISO 27001</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowCreateForm(!showCreateForm)} className="flex items-center gap-2 bg-[#334155] hover:bg-[#1E293B] text-white px-4 py-2.5 rounded-xl transition-colors text-sm shadow-md">
            <Plus className="w-4 h-4" /> Nuevo Riesgo
          </button>
        )}
      </div>

      <div className="flex items-start gap-3 bg-[#FFF7ED] border border-[#FED7AA] rounded-xl p-4">
        <Info className="w-5 h-5 text-[#EA580C] flex-shrink-0 mt-0.5" />
        <p className="text-sm text-[#C2410C]">Los riesgos se generan automáticamente cuando un control es evaluado como <strong>No Cumple</strong> o <strong>En Proceso</strong> durante una auditoría. También puedes crearlos manualmente.</p>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
        {[{ label: 'Total', value: stats.total, color: 'text-[#0F172A]' }, { label: 'Críticos', value: stats.critical, color: 'text-purple-600' }, { label: 'Altos', value: stats.high, color: 'text-[#EF4444]' }, { label: 'Pendientes', value: stats.pending, color: 'text-[#D97706]' }, { label: 'En Proceso', value: stats.inProgress, color: 'text-[#3B82F6]' }, { label: 'Mitigados', value: stats.mitigated, color: 'text-[#22C55E]' }].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0] text-center">
            <p className={`text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-xs text-[#64748B] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {showCreateForm && canEdit && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[#0F172A]">Nuevo Riesgo</h3>
            <button onClick={() => setShowCreateForm(false)} className="text-[#94A3B8] hover:text-[#64748B]"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Nombre del Riesgo *</label>
                <input type="text" value={newRisk.name} onChange={(e) => setNewRisk({ ...newRisk, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" placeholder="Ej: Acceso no autorizado a datos" />
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Control Asociado</label>
                <input type="text" value={newRisk.controlId} onChange={(e) => setNewRisk({ ...newRisk, controlId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" placeholder="Ej: A.8.2" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-[#374151] mb-1.5">Descripción *</label>
              <textarea value={newRisk.description} onChange={(e) => setNewRisk({ ...newRisk, description: e.target.value })} rows={3}
                className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all resize-none" placeholder="Describa el riesgo identificado..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Probabilidad</label>
                <select value={newRisk.probability} onChange={(e) => setNewRisk({ ...newRisk, probability: e.target.value as Risk['probability'] })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] bg-white">
                  <option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Impacto</label>
                <select value={newRisk.impact} onChange={(e) => setNewRisk({ ...newRisk, impact: e.target.value as Risk['impact'] })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] bg-white">
                  <option value="low">Bajo</option><option value="medium">Medio</option><option value="high">Alto</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#64748B]">Nivel calculado:</span>
              <span className={`px-3 py-1 rounded-full text-xs ${LEVEL_CONFIG[calculateLevel(newRisk.probability, newRisk.impact)].badge}`}>{LEVEL_CONFIG[calculateLevel(newRisk.probability, newRisk.impact)].label}</span>
            </div>
            <div>
              <label className="block text-sm text-[#374151] mb-1.5">Plan de Mitigación</label>
              <textarea value={newRisk.mitigationPlan} onChange={(e) => setNewRisk({ ...newRisk, mitigationPlan: e.target.value })} rows={2}
                className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all resize-none" placeholder="Plan de acción para mitigar el riesgo..." />
            </div>
            <div className="flex gap-3">
              <button onClick={handleCreateRisk} className="px-5 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] text-white rounded-xl text-sm transition-colors">Crear Riesgo</button>
              <button onClick={() => setShowCreateForm(false)} className="px-5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm transition-colors">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0]">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar riesgos..."
              className="w-full pl-10 pr-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" />
          </div>
          <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white">
            <option value="all">Todos los niveles</option><option value="critical">Crítico</option><option value="high">Alto</option><option value="medium">Medio</option><option value="low">Bajo</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white">
            <option value="all">Todos los estados</option><option value="pending">Pendiente</option><option value="in-progress">En Proceso</option><option value="mitigated">Mitigado</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#F1F5F9]">
                <th className="px-5 py-3.5 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Riesgo</th>
                <th className="px-5 py-3.5 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Control</th>
                <th className="px-5 py-3.5 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Prob. / Impacto</th>
                <th className="px-5 py-3.5 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Nivel</th>
                <th className="px-5 py-3.5 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Estado</th>
                {canEdit && <th className="px-5 py-3.5 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredRisks.map((risk) => {
                const levelConf = LEVEL_CONFIG[risk.level];
                const statusConf = STATUS_CONFIG[risk.status];
                return (
                  <tr key={risk.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-2">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${levelConf.dot}`} />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-[#0F172A]">{risk.name}</p>
                            {risk.autoGenerated && <span className="px-1.5 py-0.5 bg-[#F1F5F9] text-[#94A3B8] rounded text-xs">Auto</span>}
                          </div>
                          <p className="text-xs text-[#94A3B8] mt-0.5 max-w-xs line-clamp-2">{risk.description}</p>
                          {risk.mitigationPlan && <p className="text-xs text-blue-600 mt-0.5 max-w-xs line-clamp-1">Plan: {risk.mitigationPlan}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-[#94A3B8]" /><span className="text-sm text-[#334155]">{risk.controlId}</span></div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <div className="text-xs text-[#64748B]">P: <span className="text-[#0F172A]">{PROB_LABELS[risk.probability]}</span></div>
                        <div className="text-xs text-[#64748B]">I: <span className="text-[#0F172A]">{IMPACT_LABELS[risk.impact]}</span></div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs ${levelConf.badge}`}>{levelConf.label}</span></td>
                    <td className="px-5 py-4"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs ${statusConf.badge}`}>{statusConf.label}</span></td>
                    {canEdit && (
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setEditingRisk({ ...risk })} className="p-2 hover:bg-blue-50 rounded-xl transition-colors group" title="Editar">
                            <Edit className="w-4 h-4 text-[#94A3B8] group-hover:text-blue-600" />
                          </button>
                          <button onClick={() => setDeleteConfirmId(risk.id)} className="p-2 hover:bg-[#FEF2F2] rounded-xl transition-colors group" title="Eliminar">
                            <Trash2 className="w-4 h-4 text-[#94A3B8] group-hover:text-[#EF4444]" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredRisks.length === 0 && (
            <div className="py-12 text-center"><AlertTriangle className="w-12 h-12 text-[#E2E8F0] mx-auto mb-3" /><p className="text-[#94A3B8] text-sm">No se encontraron riesgos</p></div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingRisk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingRisk(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Edit className="w-5 h-5 text-blue-600" /></div>
                <div><h3 className="text-[#0F172A] font-medium">Editar Riesgo</h3><p className="text-xs text-[#94A3B8]">Modifica los datos del riesgo</p></div>
              </div>
              <button onClick={() => setEditingRisk(null)} className="p-1.5 hover:bg-[#F1F5F9] rounded-lg text-[#94A3B8]"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Nombre del Riesgo *</label>
                <input type="text" value={editingRisk.name} onChange={(e) => setEditingRisk({ ...editingRisk, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Descripción</label>
                <textarea value={editingRisk.description} onChange={(e) => setEditingRisk({ ...editingRisk, description: e.target.value })} rows={3}
                  className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Probabilidad</label>
                  <select value={editingRisk.probability} onChange={(e) => setEditingRisk({ ...editingRisk, probability: e.target.value as Risk['probability'] })}
                    className="w-full px-3 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white">
                    <option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Impacto</label>
                  <select value={editingRisk.impact} onChange={(e) => setEditingRisk({ ...editingRisk, impact: e.target.value as Risk['impact'] })}
                    className="w-full px-3 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white">
                    <option value="low">Bajo</option><option value="medium">Medio</option><option value="high">Alto</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Estado</label>
                  <select value={editingRisk.status} onChange={(e) => setEditingRisk({ ...editingRisk, status: e.target.value as Risk['status'] })}
                    className="w-full px-3 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white">
                    <option value="pending">Pendiente</option><option value="in-progress">En Proceso</option><option value="mitigated">Mitigado</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#64748B]">Nivel calculado:</span>
                <span className={`px-3 py-1 rounded-full text-xs ${LEVEL_CONFIG[calculateLevel(editingRisk.probability, editingRisk.impact)].badge}`}>{LEVEL_CONFIG[calculateLevel(editingRisk.probability, editingRisk.impact)].label}</span>
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Plan de Mitigación</label>
                <textarea value={editingRisk.mitigationPlan || ''} onChange={(e) => setEditingRisk({ ...editingRisk, mitigationPlan: e.target.value })} rows={2}
                  className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none" placeholder="Plan de acción para mitigar el riesgo..." />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleEditSave} className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-[#334155] hover:bg-[#1E293B] text-white rounded-xl text-sm transition-colors">
                <Check className="w-4 h-4" /> Guardar Cambios
              </button>
              <button onClick={() => setEditingRisk(null)} className="px-5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm transition-colors">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FEF2F2] flex items-center justify-center mx-auto mb-4"><Trash2 className="w-6 h-6 text-[#EF4444]" /></div>
            <h3 className="text-[#0F172A] font-medium mb-2">¿Eliminar riesgo?</h3>
            <p className="text-sm text-[#64748B] mb-6">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 px-4 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm">Cancelar</button>
              <button onClick={() => handleDelete(deleteConfirmId)} className="flex-1 px-4 py-2.5 bg-[#EF4444] hover:bg-[#DC2626] text-white rounded-xl text-sm">Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
