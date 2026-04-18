import {
  Shield,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Clock,
  Building2,
  ArrowUpRight,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line, Area, AreaChart,
} from 'recharts';
import { User } from '../App';

interface DashboardHomeProps {
  user: User;
}

const COLORS = {
  primary: '#334155',
  green: '#22C55E',
  red: '#EF4444',
  orange: '#F59E0B',
  purple: '#8B5CF6',
  blue: '#3B82F6',
};

export function DashboardHome({ user }: DashboardHomeProps) {
  const isCompany = user.role === 'company';

  const stats = isCompany
    ? { compliance: 72, activeAudits: 1, compliantControls: 62, nonCompliantControls: 24, identifiedRisks: 5 }
    : { compliance: 78, activeAudits: 3, compliantControls: 89, nonCompliantControls: 25, identifiedRisks: 12 };

  const complianceData = [
    { name: 'Cumplidos', value: stats.compliantControls, color: COLORS.green },
    { name: 'No Cumplidos', value: stats.nonCompliantControls, color: COLORS.red },
    { name: 'Parciales', value: 13, color: COLORS.orange },
  ];

  const riskData = [
    { level: 'Bajo', count: 4, fill: COLORS.green },
    { level: 'Medio', count: 5, fill: COLORS.orange },
    { level: 'Alto', count: 2, fill: COLORS.red },
    { level: 'Crítico', count: 1, fill: COLORS.purple },
  ];

  const trendData = [
    { month: 'Ene', cumplimiento: 62 },
    { month: 'Feb', cumplimiento: 65 },
    { month: 'Mar', cumplimiento: 71 },
    { month: 'Abr', cumplimiento: 78 },
  ];

  const domainData = [
    { domain: 'Org.', cumplidos: 12, noCumplidos: 3 },
    { domain: 'Personas', cumplidos: 15, noCumplidos: 2 },
    { domain: 'Física', cumplidos: 18, noCumplidos: 4 },
    { domain: 'Tecnológica', cumplidos: 22, noCumplidos: 8 },
    { domain: 'Operacional', cumplidos: 22, noCumplidos: 8 },
  ];

  const recentActivity = [
    { action: 'Auditoría completada', company: 'TechCorp S.A.', time: 'Hace 2 horas', type: 'success' },
    { action: 'Nuevo riesgo identificado', company: 'DataSystems', time: 'Hace 5 horas', type: 'warning' },
    { action: 'Control no cumplido detectado', company: 'SecureBank', time: 'Hace 1 día', type: 'error' },
    { action: 'Evidencia cargada', company: 'CloudServices', time: 'Hace 2 días', type: 'info' },
    { action: 'Usuario creado', company: 'TechCorp S.A.', time: 'Hace 3 días', type: 'info' },
  ];

  const activityColors: Record<string, string> = {
    success: 'bg-[#22C55E]',
    warning: 'bg-[#F59E0B]',
    error: 'bg-[#EF4444]',
    info: 'bg-[#3B82F6]',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl text-[#0F172A]">
            Bienvenido, {user.name.split(' ')[0]}
          </h1>
          <p className="text-[#64748B] text-sm mt-1">
            {isCompany
              ? `Vista de cumplimiento — ${user.companyName}`
              : 'Vista general del estado de cumplimiento ISO/IEC 27001'}
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-sm text-[#64748B] bg-white border border-[#E2E8F0] rounded-xl px-4 py-2">
          <Clock className="w-4 h-4" />
          <span>{new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Compliance % */}
        <div className="col-span-2 lg:col-span-1 bg-[#1E293B] rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-start justify-between mb-3">
            <Shield className="w-7 h-7 text-[#22C55E]" />
            <div className="text-right">
              <span className="text-3xl text-white">{stats.compliance}</span>
              <span className="text-[#94A3B8] text-lg">%</span>
            </div>
          </div>
          <p className="text-sm text-[#CBD5E1]">Cumplimiento ISO</p>
          <div className="mt-3 bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#22C55E] h-full rounded-full transition-all duration-700"
              style={{ width: `${stats.compliance}%` }}
            />
          </div>
        </div>

        {/* Active Audits */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[#F1F5F9] rounded-xl flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5 text-[#334155]" />
            </div>
            <span className="text-[#22C55E] text-xs flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +1
            </span>
          </div>
          <p className="text-2xl text-[#0F172A]">{stats.activeAudits}</p>
          <p className="text-sm text-[#64748B] mt-0.5">Auditorías Activas</p>
        </div>

        {/* Compliant */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[#F0FDF4] rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-[#22C55E]" />
            </div>
          </div>
          <p className="text-2xl text-[#0F172A]">{stats.compliantControls}</p>
          <p className="text-sm text-[#64748B] mt-0.5">Controles Cumplidos</p>
        </div>

        {/* Non-Compliant */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[#FFF1F2] rounded-xl flex items-center justify-center">
              <XCircle className="w-5 h-5 text-[#EF4444]" />
            </div>
          </div>
          <p className="text-2xl text-[#0F172A]">{stats.nonCompliantControls}</p>
          <p className="text-sm text-[#64748B] mt-0.5">No Cumplidos</p>
        </div>

        {/* Risks */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[#FFFBEB] rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
            </div>
          </div>
          <p className="text-2xl text-[#0F172A]">{stats.identifiedRisks}</p>
          <p className="text-sm text-[#64748B] mt-0.5">Riesgos Detectados</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance Trend */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[#0F172A]">Evolución del Cumplimiento</h3>
            <span className="text-xs text-[#22C55E] bg-[#F0FDF4] px-2.5 py-1 rounded-full flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" /> +16% vs Enero
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="complianceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis domain={[50, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ color: '#0F172A', fontSize: 13 }}
              />
              <Area type="monotone" dataKey="cumplimiento" stroke="#22C55E" strokeWidth={2.5} fill="url(#complianceGrad)" dot={{ fill: '#22C55E', r: 4 }} name="Cumplimiento %" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Compliance Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <h3 className="text-[#0F172A] mb-5">Distribución de Controles</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={complianceData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {complianceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span style={{ color: '#64748B', fontSize: 12 }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Domain compliance */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <h3 className="text-[#0F172A] mb-5">Cumplimiento por Dominio</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={domainData} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="domain" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span style={{ color: '#64748B', fontSize: 12 }}>{value}</span>}
              />
              <Bar dataKey="cumplidos" name="Cumplidos" fill="#22C55E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="noCumplidos" name="No Cumplidos" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Risk levels */}
        {!isCompany && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
            <h3 className="text-[#0F172A] mb-5">Distribución de Riesgos</h3>
            <div className="space-y-3">
              {riskData.map((item) => (
                <div key={item.level} className="flex items-center gap-4">
                  <div className="w-20 text-sm text-[#64748B] flex-shrink-0">{item.level}</div>
                  <div className="flex-1 bg-[#F1F5F9] rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${(item.count / 5) * 100}%`, backgroundColor: item.fill }}
                    />
                  </div>
                  <div className="w-6 text-sm text-[#0F172A] text-right">{item.count}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="bg-[#FFF1F2] rounded-xl p-3 text-center">
                <p className="text-2xl text-[#EF4444]">3</p>
                <p className="text-xs text-[#64748B] mt-0.5">Crítico/Alto</p>
              </div>
              <div className="bg-[#F0FDF4] rounded-xl p-3 text-center">
                <p className="text-2xl text-[#22C55E]">4</p>
                <p className="text-xs text-[#64748B] mt-0.5">Bajo/Medio</p>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {isCompany && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
            <h3 className="text-[#0F172A] mb-5">Actividad Reciente</h3>
            <div className="space-y-3">
              {recentActivity.slice(0, 4).map((activity, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F8FAFC] transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${activityColors[activity.type]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#0F172A]">{activity.action}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{activity.company}</p>
                  </div>
                  <span className="text-xs text-[#CBD5E1] flex-shrink-0">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recent Activity (Admin/Auditor) */}
      {!isCompany && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <h3 className="text-[#0F172A] mb-5">Actividad Reciente</h3>
          <div className="space-y-1">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#F8FAFC] transition-colors">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activityColors[activity.type]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#0F172A]">{activity.action}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{activity.company}</span>
                </div>
                <span className="text-xs text-[#CBD5E1] flex-shrink-0 hidden sm:block">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
