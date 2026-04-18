import { ReactNode, useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  ClipboardCheck,
  Shield,
  FileText,
  AlertTriangle,
  BarChart3,
  Users,
  LogOut,
  Menu,
  Bell,
  ChevronDown,
  X,
  Building2,
  CheckCheck,
} from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'warning' | 'info' | 'success' | 'error';
  read: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Auditoría vencida', message: 'La auditoría de TechCorp S.A. venció hace 2 días.', time: 'Hace 2 horas', type: 'error', read: false },
  { id: '2', title: 'Nuevo riesgo crítico', message: 'Se identificó un riesgo crítico en controles de acceso.', time: 'Hace 5 horas', type: 'warning', read: false },
  { id: '3', title: 'Evidencia aprobada', message: 'La evidencia de DataSystems fue aprobada correctamente.', time: 'Ayer', type: 'success', read: false },
  { id: '4', title: 'Usuario nuevo', message: 'Laura Fernández fue agregada como auditora.', time: 'Hace 2 días', type: 'info', read: true },
  { id: '5', title: 'Control actualizado', message: 'El control A.9.1.1 fue actualizado a estado conforme.', time: 'Hace 3 días', type: 'success', read: true },
];

const NOTIF_STYLES = {
  warning: { dot: 'bg-amber-400', bg: 'bg-amber-50', icon: '⚠️' },
  info:    { dot: 'bg-blue-400',  bg: 'bg-blue-50',  icon: 'ℹ️' },
  success: { dot: 'bg-green-400', bg: 'bg-green-50', icon: '✅' },
  error:   { dot: 'bg-red-400',   bg: 'bg-red-50',   icon: '🔴' },
};
import { User } from '../App';

interface DashboardLayoutProps {
  user: User;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  children: ReactNode;
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  auditor: 'Auditor',
  company: 'Empresa',
};

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-[#22C55E]/15 text-[#16A34A]',
  auditor: 'bg-blue-100 text-blue-700',
  company: 'bg-purple-100 text-purple-700',
};

export function DashboardLayout({
  user,
  currentView,
  onNavigate,
  onLogout,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const markAllRead = () => setNotifications(notifications.map((n) => ({ ...n, read: true })));
  const markRead = (id: string) => setNotifications(notifications.map((n) => n.id === id ? { ...n, read: true } : n));

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['admin', 'auditor', 'company'],
    },
    {
      id: 'audits',
      label: 'Auditorías',
      icon: ClipboardCheck,
      roles: ['admin', 'auditor'],
    },
    {
      id: 'controls',
      label: 'Controles ISO 27001',
      icon: Shield,
      roles: ['admin', 'auditor', 'company'],
    },
    {
      id: 'risks',
      label: 'Riesgos',
      icon: AlertTriangle,
      roles: ['admin', 'auditor'],
    },
    {
      id: 'evidence',
      label: 'Evidencias',
      icon: FileText,
      roles: ['admin', 'auditor', 'company'],
    },
    {
      id: 'reports',
      label: 'Reportes',
      icon: BarChart3,
      roles: ['admin', 'auditor', 'company'],
    },
    {
      id: 'users',
      label: 'Usuarios',
      icon: Users,
      roles: ['admin'],
    },
  ];

  const menuItems = allMenuItems.filter((item) => item.roles.includes(user.role));

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className={`h-16 flex items-center px-4 border-b border-white/10 ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
        {sidebarOpen && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#22C55E] rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white text-sm leading-none">AuditISO</p>
              <p className="text-[#94A3B8] text-xs">27001 Platform</p>
            </div>
          </div>
        )}
        {!sidebarOpen && (
          <div className="w-8 h-8 bg-[#22C55E] rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex p-1.5 hover:bg-white/10 rounded-lg transition-colors text-[#94A3B8] hover:text-white"
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* User info */}
      <div className={`p-4 border-b border-white/10 ${!sidebarOpen && 'flex justify-center'}`}>
        {sidebarOpen ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#334155] border-2 border-[#475569] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">{user.name[0].toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm truncate">{user.name}</p>
              <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${ROLE_COLORS[user.role]}`}>
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-[#334155] border-2 border-[#475569] flex items-center justify-center">
            <span className="text-white text-sm">{user.name[0].toUpperCase()}</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {sidebarOpen && (
          <p className="text-[#64748B] text-xs uppercase tracking-wider px-3 py-2">Navegación</p>
        )}
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileSidebarOpen(false);
              }}
              title={!sidebarOpen ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm ${
                isActive
                  ? 'bg-[#22C55E] text-white shadow-lg shadow-[#22C55E]/20'
                  : 'text-[#94A3B8] hover:bg-white/8 hover:text-white'
              } ${!sidebarOpen && 'justify-center'}`}
            >
              <Icon className={`flex-shrink-0 ${isActive ? 'w-5 h-5' : 'w-5 h-5'}`} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#94A3B8] hover:bg-[#EF4444]/10 hover:text-[#EF4444] transition-all text-sm ${!sidebarOpen && 'justify-center'}`}
          title={!sidebarOpen ? 'Cerrar Sesión' : undefined}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span>Cerrar Sesión</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F1F5F9] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#1E293B] ${
          sidebarOpen ? 'w-64' : 'w-[72px]'
        } transition-all duration-300 flex-shrink-0`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative w-64 bg-[#1E293B] h-full z-10">
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-4 right-4 text-[#94A3B8] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center px-4 lg:px-6 gap-4 flex-shrink-0 z-10">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 hover:bg-[#F1F5F9] rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5 text-[#64748B]" />
          </button>

          {/* Page title */}
          <div className="flex-1">
            <p className="text-sm text-[#64748B]">
              {menuItems.find((m) => m.id === currentView)?.label || 'Dashboard'}
            </p>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                className="relative p-2 hover:bg-[#F1F5F9] rounded-lg transition-colors"
              >
                <Bell className="w-5 h-5 text-[#64748B]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#EF4444] rounded-full flex items-center justify-center">
                    <span className="text-white text-[9px] font-bold">{unreadCount}</span>
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] z-30 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F5F9]">
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">Notificaciones</p>
                      {unreadCount > 0 && <p className="text-xs text-[#94A3B8]">{unreadCount} sin leer</p>}
                    </div>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-[#64748B] hover:text-[#334155] transition-colors">
                        <CheckCheck className="w-3.5 h-3.5" />
                        Marcar todas
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#F8FAFC]">
                    {notifications.map((n) => {
                      const style = NOTIF_STYLES[n.type];
                      return (
                        <button
                          key={n.id}
                          onClick={() => markRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F8FAFC] transition-colors flex gap-3 items-start ${!n.read ? style.bg : ''}`}
                        >
                          <span className="text-base mt-0.5 flex-shrink-0">{style.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className={`text-xs font-medium truncate ${n.read ? 'text-[#64748B]' : 'text-[#0F172A]'}`}>{n.title}</p>
                              {!n.read && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${style.dot}`} />}
                            </div>
                            <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-2">{n.message}</p>
                            <p className="text-[10px] text-[#CBD5E1] mt-1">{n.time}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {unreadCount === 0 && (
                    <div className="py-8 text-center">
                      <Bell className="w-8 h-8 text-[#E2E8F0] mx-auto mb-2" />
                      <p className="text-xs text-[#94A3B8]">Todo al día, sin notificaciones</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 hover:bg-[#F1F5F9] rounded-xl transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-[#1E293B] flex items-center justify-center">
                  <span className="text-white text-sm">{user.name[0].toUpperCase()}</span>
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm text-[#0F172A] leading-none">{user.name}</p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">{ROLE_LABELS[user.role]}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#E2E8F0] py-2 z-20">
                  <div className="px-4 py-3 border-b border-[#F1F5F9]">
                    <p className="text-sm text-[#0F172A]">{user.name}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{user.email}</p>
                    {user.companyName && (
                      <div className="flex items-center gap-1 mt-1">
                        <Building2 className="w-3 h-3 text-[#94A3B8]" />
                        <p className="text-xs text-[#94A3B8]">{user.companyName}</p>
                      </div>
                    )}
                  </div>
                  <div className="p-1">
                    <span className={`mx-3 my-1 inline-block text-xs px-2 py-1 rounded-full ${ROLE_COLORS[user.role]}`}>
                      {ROLE_LABELS[user.role]}
                    </span>
                  </div>
                  <div className="border-t border-[#F1F5F9] mt-1 pt-1 px-1">
                    <button
                      onClick={() => { setProfileOpen(false); onLogout(); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#EF4444] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-6 max-w-[1400px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
