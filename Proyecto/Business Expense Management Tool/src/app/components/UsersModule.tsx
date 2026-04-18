import { useState, useEffect } from 'react';
import { usersApi } from '../../api';
import { UserCog, Plus, Search, Edit, Trash2, Mail, Building2, X, Check, AlertCircle, RefreshCw } from 'lucide-react';

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'auditor' | 'company';
  company?: string;
  status: 'active' | 'inactive';
  lastLogin: Date | null;
  createdAt: Date;
}

const ROLE_CONFIG = {
  admin:   { label: 'Administrador', badge: 'bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]', dot: 'bg-[#22C55E]' },
  auditor: { label: 'Auditor',       badge: 'bg-blue-50 text-blue-700 border border-blue-200',     dot: 'bg-blue-500'  },
  company: { label: 'Empresa',       badge: 'bg-purple-50 text-purple-700 border border-purple-200', dot: 'bg-purple-500' },
};

function parseUser(u: any): AppUser {
  return {
    id:        u.id,
    name:      u.name,
    email:     u.email,
    role:      u.role,
    company:   u.company ?? undefined,
    status:    u.status ?? 'active',
    lastLogin: u.lastLogin ? new Date(u.lastLogin) : null,
    createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
  };
}

export function UsersModule() {
  const [users,        setUsers]        = useState<AppUser[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm,   setSearchTerm]   = useState('');
  const [roleFilter,   setRoleFilter]   = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingUser,  setEditingUser]  = useState<AppUser | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [saving,       setSaving]       = useState(false);

  const [newUser, setNewUser] = useState({
    name: '', email: '', password: '', role: 'company' as AppUser['role'], company: '',
  });
  const [editPassword, setEditPassword] = useState('');

  // ─── Carga inicial ────────────────────────────────────────────────────────
  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await usersApi.getAll();
      setUsers((data as any[]).map(parseUser));
    } catch (e: any) {
      setError(e.message || 'Error cargando usuarios. Verifica que el backend esté corriendo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  // ─── Crear ────────────────────────────────────────────────────────────────
  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email) return;
    setSaving(true);
    const payload = {
      id:       crypto.randomUUID(),
      name:     newUser.name,
      email:    newUser.email,
      password: newUser.password || 'password123',
      role:     newUser.role,
      company:  newUser.role === 'company' ? (newUser.company || null) : null,
    };
    try {
      const created = await usersApi.create(payload);
      setUsers(prev => [parseUser(created), ...prev]);
      setNewUser({ name: '', email: '', password: '', role: 'company', company: '' });
      setEditPassword('');
      setShowCreateForm(false);
    } catch (e: any) {
      alert(e.message || 'Error creando usuario');
    } finally {
      setSaving(false);
    }
  };

  // ─── Editar ───────────────────────────────────────────────────────────────
  const handleEditSave = async () => {
    if (!editingUser) return;
    setSaving(true);
    const payload: any = {
      name:    editingUser.name,
      email:   editingUser.email,
      role:    editingUser.role,
      company: editingUser.role === 'company' ? (editingUser.company || null) : null,
      status:  editingUser.status,
    };
    if (editPassword.trim()) payload.password = editPassword.trim();
    try {
      await usersApi.update(editingUser.id, payload);
      setEditPassword('');
      setUsers(prev => prev.map(u =>
        u.id === editingUser.id
          ? { ...editingUser, company: payload.company ?? undefined }
          : u
      ));
      setEditingUser(null);
    } catch (e: any) {
      alert(e.message || 'Error editando usuario');
    } finally {
      setSaving(false);
    }
  };

  // ─── Eliminar ─────────────────────────────────────────────────────────────
  const handleDeleteUser = async (id: string) => {
    try {
      await usersApi.delete(id);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (e: any) {
      alert(e.message || 'Error eliminando usuario');
    }
    setDeleteConfirmId(null);
  };

  // ─── Cambiar estado ───────────────────────────────────────────────────────
  const handleToggleStatus = async (id: string) => {
    const u = users.find(u => u.id === id);
    if (!u) return;
    const newStatus = u.status === 'active' ? 'inactive' : 'active';
    try {
      await usersApi.update(id, {
        name: u.name, email: u.email, role: u.role,
        company: u.company || null, status: newStatus,
      });
      setUsers(prev => prev.map(usr => usr.id === id ? { ...usr, status: newStatus } : usr));
    } catch (e: any) {
      alert(e.message || 'Error cambiando estado');
    }
  };

  // ─── Filtrado ─────────────────────────────────────────────────────────────
  const filteredUsers = users.filter(u => {
    const matchSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.company?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchRole   = roleFilter   === 'all' || u.role   === roleFilter;
    const matchStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const stats = {
    total:     users.length,
    admins:    users.filter(u => u.role   === 'admin').length,
    auditors:  users.filter(u => u.role   === 'auditor').length,
    companies: users.filter(u => u.role   === 'company').length,
    active:    users.filter(u => u.status === 'active').length,
    inactive:  users.filter(u => u.status === 'inactive').length,
  };

  // ─── Estados de carga y error ─────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-10 h-10 border-4 border-[#334155] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Cargando usuarios...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-14 h-14 rounded-full bg-[#FEF2F2] flex items-center justify-center">
          <AlertCircle className="w-7 h-7 text-[#EF4444]" />
        </div>
        <div className="text-center">
          <p className="text-[#0F172A] font-medium mb-1">No se pudieron cargar los usuarios</p>
          <p className="text-sm text-[#64748B] max-w-sm">{error}</p>
        </div>
        <button
          onClick={loadUsers}
          className="flex items-center gap-2 px-4 py-2 bg-[#334155] hover:bg-[#1E293B] text-white rounded-xl text-sm transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl text-[#0F172A]">Gestión de Usuarios</h1>
          <p className="text-sm text-[#64748B] mt-1">Administración de accesos y roles del sistema</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-2 bg-[#334155] hover:bg-[#1E293B] text-white px-4 py-2.5 rounded-xl transition-colors text-sm shadow-md"
        >
          <Plus className="w-4 h-4" /> Nuevo Usuario
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
        {[
          { label: 'Total',     value: stats.total,     color: 'text-[#0F172A]'  },
          { label: 'Admins',    value: stats.admins,    color: 'text-[#22C55E]'  },
          { label: 'Auditores', value: stats.auditors,  color: 'text-[#3B82F6]'  },
          { label: 'Empresas',  value: stats.companies, color: 'text-purple-600' },
          { label: 'Activos',   value: stats.active,    color: 'text-[#22C55E]'  },
          { label: 'Inactivos', value: stats.inactive,  color: 'text-[#94A3B8]'  },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0] text-center">
            <p className={`text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-xs text-[#64748B] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[#0F172A]">Nuevo Usuario</h3>
            <button onClick={() => setShowCreateForm(false)} className="text-[#94A3B8] hover:text-[#64748B]">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Nombre Completo *</label>
                <input type="text" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all"
                  placeholder="Juan Pérez" />
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Correo Electrónico *</label>
                <input type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all"
                  placeholder="correo@empresa.com" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Contraseña *</label>
                <input type="password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all"
                  placeholder="Mínimo 6 caracteres" />
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Rol *</label>
                <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value as AppUser['role'] })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] bg-white">
                  <option value="company">Empresa</option>
                  <option value="auditor">Auditor</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {newUser.role === 'company' && (
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Empresa</label>
                  <input type="text" value={newUser.company} onChange={e => setNewUser({ ...newUser, company: e.target.value })}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all"
                    placeholder="Nombre de la empresa" />
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={handleCreateUser} disabled={saving || !newUser.name || !newUser.email}
                className="px-5 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white rounded-xl text-sm transition-colors">
                {saving ? 'Guardando...' : 'Crear Usuario'}
              </button>
              <button onClick={() => setShowCreateForm(false)} className="px-5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm transition-colors">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0]">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, email o empresa..."
              className="w-full pl-10 pr-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
            className="px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white">
            <option value="all">Todos los roles</option>
            <option value="admin">Administrador</option>
            <option value="auditor">Auditor</option>
            <option value="company">Empresa</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white">
            <option value="all">Todos los estados</option>
            <option value="active">Activo</option>
            <option value="inactive">Inactivo</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#F1F5F9]">
                {['Usuario','Rol','Empresa','Estado','Último Acceso','Acciones'].map(h => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs text-[#94A3B8] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredUsers.map(user => {
                const roleConf = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.company;
                return (
                  <tr key={user.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${user.status === 'active' ? 'bg-[#1E293B]' : 'bg-[#E2E8F0]'}`}>
                          <span className={`text-sm ${user.status === 'active' ? 'text-white' : 'text-[#94A3B8]'}`}>{user.name[0]?.toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="text-sm text-[#0F172A]">{user.name}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3 text-[#CBD5E1]" />
                            <p className="text-xs text-[#94A3B8]">{user.email}</p>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs ${roleConf.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${roleConf.dot}`} />
                        {roleConf.label}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {user.company
                        ? <div className="flex items-center gap-1.5 text-sm text-[#64748B]"><Building2 className="w-3.5 h-3.5 text-[#CBD5E1]" />{user.company}</div>
                        : <span className="text-sm text-[#CBD5E1]">—</span>
                      }
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={() => handleToggleStatus(user.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-colors ${user.status === 'active' ? 'bg-[#F0FDF4] text-[#16A34A] hover:bg-[#DCFCE7]' : 'bg-[#F1F5F9] text-[#94A3B8] hover:bg-[#E2E8F0]'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-[#22C55E]' : 'bg-[#CBD5E1]'}`} />
                        {user.status === 'active' ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#64748B]">
                      {user.lastLogin ? user.lastLogin.toLocaleDateString('es-ES') : '—'}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditingUser({ ...user })} className="p-2 hover:bg-blue-50 rounded-xl transition-colors group" title="Editar">
                          <Edit className="w-4 h-4 text-[#CBD5E1] group-hover:text-blue-600" />
                        </button>
                        <button onClick={() => setDeleteConfirmId(user.id)} className="p-2 hover:bg-[#FEF2F2] rounded-xl transition-colors group" title="Eliminar">
                          <Trash2 className="w-4 h-4 text-[#CBD5E1] group-hover:text-[#EF4444]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredUsers.length === 0 && (
            <div className="py-12 text-center">
              <UserCog className="w-12 h-12 text-[#E2E8F0] mx-auto mb-3" />
              <p className="text-[#94A3B8] text-sm">
                {users.length === 0 ? 'No hay usuarios en la base de datos' : 'No se encontraron usuarios con ese filtro'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingUser(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Edit className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-[#0F172A] font-medium">Editar Usuario</h3>
                  <p className="text-xs text-[#94A3B8]">Modifica los datos del usuario</p>
                </div>
              </div>
              <button onClick={() => setEditingUser(null)} className="p-1.5 hover:bg-[#F1F5F9] rounded-lg text-[#94A3B8]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Nombre Completo *</label>
                <input type="text" value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Correo Electrónico *</label>
                <input type="email" value={editingUser.email} onChange={e => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Nueva Contraseña <span className="text-[#94A3B8]">(dejar vacío para no cambiar)</span></label>
                <input type="password" value={editPassword} onChange={e => setEditPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  placeholder="Nueva contraseña..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Rol *</label>
                  <select value={editingUser.role}
                    onChange={e => setEditingUser({ ...editingUser, role: e.target.value as AppUser['role'], company: e.target.value !== 'company' ? undefined : editingUser.company })}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white">
                    <option value="company">Empresa</option>
                    <option value="auditor">Auditor</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Estado</label>
                  <select value={editingUser.status} onChange={e => setEditingUser({ ...editingUser, status: e.target.value as AppUser['status'] })}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white">
                    <option value="active">Activo</option>
                    <option value="inactive">Inactivo</option>
                  </select>
                </div>
              </div>
              {editingUser.role === 'company' && (
                <div>
                  <label className="block text-sm text-[#374151] mb-1.5">Empresa</label>
                  <input type="text" value={editingUser.company || ''} onChange={e => setEditingUser({ ...editingUser, company: e.target.value })}
                    className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="Nombre de la empresa" />
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleEditSave} disabled={saving || !editingUser.name || !editingUser.email}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-[#334155] hover:bg-[#1E293B] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white rounded-xl text-sm transition-colors">
                <Check className="w-4 h-4" />
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
              <button onClick={() => setEditingUser(null)} className="px-5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm transition-colors">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FEF2F2] flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-[#EF4444]" />
            </div>
            <h3 className="text-[#0F172A] font-medium mb-2">¿Eliminar usuario?</h3>
            <p className="text-sm text-[#64748B] mb-6">Esta acción no se puede deshacer. El usuario perderá todo acceso al sistema.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 px-4 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm">Cancelar</button>
              <button onClick={() => handleDeleteUser(deleteConfirmId)} className="flex-1 px-4 py-2.5 bg-[#EF4444] hover:bg-[#DC2626] text-white rounded-xl text-sm">Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
