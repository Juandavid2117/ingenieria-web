import { useState } from 'react';
import { Plus, Search, Filter, Eye, Edit, CheckCircle2, Clock, Calendar, Building2, ChevronRight, X, ClipboardCheck, Trash2, Check, User2 } from 'lucide-react';
import { User } from '../App';
import { AuditDetails } from './AuditDetails';
import { useAppContext, computeProgress, Audit, ISO_CATALOGUE } from '../AppContext';
import { auditsApi } from '../../api';

interface AuditsModuleProps { user: User; }

export function AuditsModule({ user }: AuditsModuleProps) {
  const { audits, setAudits } = useAppContext();
  const canEdit = user.role === 'admin' || user.role === 'auditor';

  const visibleAudits = user.role === 'company'
    ? audits.filter(a => a.companyName === user.companyName)
    : audits;

  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in-progress' | 'completed'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAudit, setEditingAudit] = useState<Audit | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [newAudit, setNewAudit] = useState({ companyName: '', scope: '', dueDate: '', auditor: user.name });

  const handleCreate = async () => {
    if (!newAudit.companyName || !newAudit.scope) return;
    const payload: Audit = {
      id: crypto.randomUUID(),
      companyName: newAudit.companyName,
      scope: newAudit.scope,
      status: 'in-progress',
      createdAt: new Date(),
      dueDate: newAudit.dueDate ? new Date(newAudit.dueDate) : undefined,
      auditor: newAudit.auditor || user.name,
      controls: [],
    };
    try {
      const created = await auditsApi.create(payload);
      setAudits([{ ...created, createdAt: new Date(created.createdAt), dueDate: created.dueDate ? new Date(created.dueDate) : undefined, controls: [] }, ...audits]);
    } catch (e) { console.error('Error creando auditoría:', e); }
    setNewAudit({ companyName: '', scope: '', dueDate: '', auditor: user.name });
    setShowCreateForm(false);
  };

  const handleEditSave = async () => {
    if (!editingAudit) return;
    try {
      const updated = await auditsApi.update(editingAudit.id, editingAudit);
      setAudits(audits.map(a => a.id === editingAudit.id ? { ...updated, createdAt: new Date(updated.createdAt), dueDate: updated.dueDate ? new Date(updated.dueDate) : undefined, controls: editingAudit.controls } : a));
    } catch (e) { console.error('Error actualizando auditoría:', e); }
    setEditingAudit(null);
  };

  const handleDelete = async (id: string) => {
    try {
      await auditsApi.delete(id);
      setAudits(audits.filter(a => a.id !== id));
    } catch (e) { console.error('Error eliminando auditoría:', e); }
    setDeleteConfirmId(null);
  };

  const filtered = visibleAudits.filter(a => {
    const matchSearch = a.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || a.scope.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = { total: visibleAudits.length, inProgress: visibleAudits.filter(a => a.status === 'in-progress').length, completed: visibleAudits.filter(a => a.status === 'completed').length };

  if (selectedAuditId) {
    return <AuditDetails auditId={selectedAuditId} user={user} onBack={() => setSelectedAuditId(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl text-[#0F172A]">Auditorías ISO 27001</h1>
          <p className="text-sm text-[#64748B] mt-1">{user.role === 'company' ? `Auditorías de ${user.companyName}` : 'Gestión de auditorías de cumplimiento'}</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowCreateForm(!showCreateForm)} className="flex items-center gap-2 bg-[#334155] hover:bg-[#1E293B] text-white px-4 py-2.5 rounded-xl transition-colors text-sm shadow-md">
            <Plus className="w-4 h-4" /> Nueva Auditoría
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[{ label: 'Total', value: stats.total, color: 'text-[#0F172A]' }, { label: 'En Proceso', value: stats.inProgress, color: 'text-[#3B82F6]' }, { label: 'Completadas', value: stats.completed, color: 'text-[#22C55E]' }].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
            <p className={`text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-sm text-[#64748B] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {showCreateForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[#0F172A]">Nueva Auditoría</h3>
            <button onClick={() => setShowCreateForm(false)} className="text-[#94A3B8] hover:text-[#64748B]"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Empresa *', key: 'companyName', placeholder: 'Ej: TechCorp S.A.' },
              { label: 'Alcance *', key: 'scope', placeholder: 'Ej: Sistema de gestión integral' },
              { label: 'Auditor asignado', key: 'auditor', placeholder: user.name },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm text-[#374151] mb-1.5">{f.label}</label>
                <input type="text" value={(newAudit as any)[f.key]} onChange={e => setNewAudit({ ...newAudit, [f.key]: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" placeholder={f.placeholder} />
              </div>
            ))}
            <div>
              <label className="block text-sm text-[#374151] mb-1.5">Fecha límite</label>
              <input type="date" value={newAudit.dueDate} onChange={e => setNewAudit({ ...newAudit, dueDate: e.target.value })}
                className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={handleCreate} className="px-5 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] text-white rounded-xl text-sm transition-colors">Crear Auditoría</button>
            <button onClick={() => setShowCreateForm(false)} className="px-5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm transition-colors">Cancelar</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0]">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar por empresa o alcance..."
              className="w-full pl-10 pr-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#94A3B8]" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white">
              <option value="all">Todos los estados</option>
              <option value="in-progress">En proceso</option>
              <option value="completed">Completadas</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map(audit => {
          const p = computeProgress(audit);
          return (
            <div key={audit.id} className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] hover:shadow-md transition-all overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-11 h-11 bg-[#F1F5F9] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-[#334155]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-[#0F172A] text-base">{audit.companyName}</h3>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs ${audit.status === 'completed' ? 'bg-[#F0FDF4] text-[#16A34A]' : 'bg-blue-50 text-blue-700'}`}>
                          {audit.status === 'completed' ? <><CheckCircle2 className="w-3 h-3" />Completada</> : <><Clock className="w-3 h-3" />En Proceso</>}
                        </span>
                      </div>
                      <p className="text-sm text-[#64748B] mt-0.5">{audit.scope}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-[#94A3B8] flex-wrap">
                        <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{audit.createdAt.toLocaleDateString('es-ES')}</div>
                        {audit.dueDate && <div className="flex items-center gap-1 text-[#F59E0B]"><Calendar className="w-3.5 h-3.5" />Vence: {audit.dueDate.toLocaleDateString('es-ES')}</div>}
                        <div className="flex items-center gap-1"><User2 className="w-3.5 h-3.5" />{audit.auditor}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="hidden md:block text-right">
                      <div className="flex items-center justify-end gap-2 mb-1">
                        <span className="text-xs text-[#64748B]">{p.evaluated}/{p.total} evaluados</span>
                        <span className="text-sm text-[#0F172A]">{p.progress}%</span>
                      </div>
                      <div className="w-32 bg-[#F1F5F9] rounded-full h-2">
                        <div className={`h-2 rounded-full transition-all ${p.progress === 100 ? 'bg-[#22C55E]' : 'bg-[#334155]'}`} style={{ width: `${p.progress}%` }} />
                      </div>
                      {p.evaluated > 0 && (
                        <p className="text-xs text-[#22C55E] mt-0.5 text-right">{p.compliance}% conformidad</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setSelectedAuditId(audit.id)} className="p-2 hover:bg-[#F1F5F9] rounded-xl transition-colors group" title="Ver detalles">
                        <Eye className="w-4 h-4 text-[#94A3B8] group-hover:text-[#334155]" />
                      </button>
                      {canEdit && <>
                        <button onClick={() => setEditingAudit({ ...audit })} className="p-2 hover:bg-blue-50 rounded-xl transition-colors group" title="Editar">
                          <Edit className="w-4 h-4 text-[#94A3B8] group-hover:text-blue-600" />
                        </button>
                        <button onClick={() => setDeleteConfirmId(audit.id)} className="p-2 hover:bg-[#FEF2F2] rounded-xl transition-colors group" title="Eliminar">
                          <Trash2 className="w-4 h-4 text-[#94A3B8] group-hover:text-[#EF4444]" />
                        </button>
                      </>}
                      <button onClick={() => setSelectedAuditId(audit.id)} className="hidden md:flex p-2 hover:bg-[#F1F5F9] rounded-xl transition-colors group">
                        <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#334155]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile progress */}
                <div className="md:hidden mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[#64748B]">{p.evaluated}/{p.total} controles</span>
                    <span className="text-sm text-[#0F172A]">{p.progress}%</span>
                  </div>
                  <div className="w-full bg-[#F1F5F9] rounded-full h-2">
                    <div className={`h-2 rounded-full ${p.progress === 100 ? 'bg-[#22C55E]' : 'bg-[#334155]'}`} style={{ width: `${p.progress}%` }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-[#E2E8F0] text-center">
            <ClipboardCheck className="w-12 h-12 text-[#E2E8F0] mx-auto mb-3" />
            <p className="text-[#94A3B8]">No se encontraron auditorías</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingAudit(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Edit className="w-5 h-5 text-blue-600" /></div>
                <div><h3 className="text-[#0F172A] font-medium">Editar Auditoría</h3><p className="text-xs text-[#94A3B8]">Modifica los datos de la auditoría</p></div>
              </div>
              <button onClick={() => setEditingAudit(null)} className="p-1.5 hover:bg-[#F1F5F9] rounded-lg text-[#94A3B8]"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Empresa *', key: 'companyName' },
                { label: 'Alcance *', key: 'scope' },
                { label: 'Auditor', key: 'auditor' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm text-[#374151] mb-1.5">{f.label}</label>
                  <input type="text" value={(editingAudit as any)[f.key] || ''} onChange={e => setEditingAudit({ ...editingAudit, [f.key]: e.target.value } as Audit)}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Estado</label>
                  <select value={editingAudit.status} onChange={e => setEditingAudit({ ...editingAudit, status: e.target.value as Audit['status'] })}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white">
                    <option value="in-progress">En Proceso</option>
                    <option value="completed">Completada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Fecha límite</label>
                  <input type="date" value={editingAudit.dueDate ? editingAudit.dueDate.toISOString().split('T')[0] : ''}
                    onChange={e => setEditingAudit({ ...editingAudit, dueDate: e.target.value ? new Date(e.target.value) : undefined })}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleEditSave} className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-[#334155] hover:bg-[#1E293B] text-white rounded-xl text-sm transition-colors">
                <Check className="w-4 h-4" /> Guardar Cambios
              </button>
              <button onClick={() => setEditingAudit(null)} className="px-5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm transition-colors">Cancelar</button>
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
            <h3 className="text-[#0F172A] font-medium mb-2">¿Eliminar auditoría?</h3>
            <p className="text-sm text-[#64748B] mb-6">Esta acción no se puede deshacer. Se eliminará toda la información de esta auditoría.</p>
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
