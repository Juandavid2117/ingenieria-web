import { useState } from 'react';
import { Shield, Search, CheckCircle2, XCircle, Clock, Circle, FileText, ChevronDown, ChevronUp, Building2 } from 'lucide-react';
import { User } from '../App';
import { useAppContext, ISO_CATALOGUE, ControlStatus } from '../AppContext';

const STATUS_MAP = {
  compliant: { icon: CheckCircle2, label: 'Cumple', badge: 'bg-[#F0FDF4] text-[#16A34A]', color: 'text-[#22C55E]' },
  'non-compliant': { icon: XCircle, label: 'No Cumple', badge: 'bg-[#FEF2F2] text-[#DC2626]', color: 'text-[#EF4444]' },
  'in-progress': { icon: Clock, label: 'En Proceso', badge: 'bg-[#FFFBEB] text-[#D97706]', color: 'text-[#F59E0B]' },
  'not-evaluated': { icon: Circle, label: 'No Evaluado', badge: 'bg-[#F8FAFC] text-[#94A3B8]', color: 'text-[#CBD5E1]' },
};

const DOMAIN_COLORS: Record<string, { bg: string; text: string; accent: string }> = {
  'Controles Organizacionales': { bg: 'bg-purple-50', text: 'text-purple-700', accent: 'border-purple-200' },
  'Controles de Personas': { bg: 'bg-blue-50', text: 'text-blue-700', accent: 'border-blue-200' },
  'Controles Físicos': { bg: 'bg-amber-50', text: 'text-amber-700', accent: 'border-amber-200' },
  'Controles Tecnológicos': { bg: 'bg-emerald-50', text: 'text-emerald-700', accent: 'border-emerald-200' },
};

interface ControlsModuleProps { user: User; }

export function ControlsModule({ user }: ControlsModuleProps) {
  const { audits, companies } = useAppContext();
  const isCompany = user.role === 'company';
  const canEdit = user.role === 'admin' || user.role === 'auditor';

  // Company sees their own audit's control status; admin can pick company
  const [selectedCompany, setSelectedCompany] = useState<string>(
    isCompany ? (user.companyName || '') : (companies[0] || '')
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [expandedControl, setExpandedControl] = useState<string | null>(null);

  // Merge all evaluated controls from audits of the selected company
  const auditControls: Record<string, ControlStatus> = {};
  const companyAudits = audits.filter(a => a.companyName === selectedCompany);
  for (const audit of companyAudits) {
    for (const c of audit.controls) {
      // last evaluated status wins (most recent audit)
      auditControls[c.controlId] = c.status;
    }
  }

  // Build enriched control list with real status from audits
  const enrichedControls = ISO_CATALOGUE.map(c => ({
    ...c,
    status: auditControls[c.id] || 'not-evaluated',
    evidences: 0,
  }));

  const domains = Array.from(new Set(enrichedControls.map((c) => c.domain)));

  const filteredControls = enrichedControls.filter((control) => {
    const matchesSearch = control.title.toLowerCase().includes(searchTerm.toLowerCase()) || control.id.toLowerCase().includes(searchTerm.toLowerCase()) || control.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDomain = selectedDomain === 'all' || control.domain === selectedDomain;
    const matchesStatus = selectedStatus === 'all' || control.status === selectedStatus;
    return matchesSearch && matchesDomain && matchesStatus;
  });

  const stats = {
    total: enrichedControls.length,
    compliant: enrichedControls.filter((c) => c.status === 'compliant').length,
    nonCompliant: enrichedControls.filter((c) => c.status === 'non-compliant').length,
    inProgress: enrichedControls.filter((c) => c.status === 'in-progress').length,
    notEvaluated: enrichedControls.filter((c) => c.status === 'not-evaluated').length,
  };

  const evaluated = stats.compliant + stats.nonCompliant + stats.inProgress;
  const compliance = evaluated > 0 ? Math.round((stats.compliant / evaluated) * 100) : 0;

  const controlsByDomain = domains.reduce((acc, domain) => {
    acc[domain] = filteredControls.filter((c) => c.domain === domain);
    return acc;
  }, {} as Record<string, typeof enrichedControls>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl text-[#0F172A]">Controles ISO 27001:2022</h1>
          <p className="text-sm text-[#64748B] mt-1">Catálogo completo — {enrichedControls.length} controles de seguridad de la información</p>
        </div>
        {!isCompany && (
          <div className="flex flex-col gap-1 min-w-[220px]">
            <label className="text-xs text-[#64748B] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              Ver controles de empresa
            </label>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] bg-white text-[#0F172A] shadow-sm"
            >
              {companies.length === 0 && (
                <option value="">Sin empresas registradas</option>
              )}
              {companies.map((company) => (
                <option key={company} value={company}>{company}</option>
              ))}
            </select>
            {selectedCompany && (
              <p className="text-xs text-[#94A3B8]">
                {companyAudits.length} auditoría{companyAudits.length !== 1 ? 's' : ''} registrada{companyAudits.length !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-[#1E293B] rounded-2xl p-5 text-white">
          <p className="text-3xl">{compliance}%</p>
          <p className="text-sm text-[#94A3B8] mt-0.5">Cumplimiento</p>
          <div className="mt-2 bg-white/10 rounded-full h-1.5">
            <div className="bg-[#22C55E] h-1.5 rounded-full" style={{ width: `${compliance}%` }} />
          </div>
        </div>
        {[
          { label: 'Total', value: stats.total, color: 'text-[#0F172A]' },
          { label: 'Cumplidos', value: stats.compliant, color: 'text-[#22C55E]' },
          { label: 'No Cumplidos', value: stats.nonCompliant, color: 'text-[#EF4444]' },
          { label: 'En Proceso', value: stats.inProgress, color: 'text-[#F59E0B]' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
            <p className={`text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-sm text-[#64748B] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0]">
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por código, título o descripción..."
              className="w-full pl-10 pr-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setSelectedDomain('all')}
              className={`px-3 py-1.5 rounded-xl text-xs transition-all ${selectedDomain === 'all' ? 'bg-[#334155] text-white' : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'}`}>
              Todos ({enrichedControls.length})
            </button>
            {domains.map((domain) => {
              const dc = DOMAIN_COLORS[domain] || { bg: 'bg-gray-50', text: 'text-gray-700' };
              const count = ISO_CATALOGUE.filter(c => c.domain === domain).length;
              return (
                <button key={domain} onClick={() => setSelectedDomain(domain === selectedDomain ? 'all' : domain)}
                  className={`px-3 py-1.5 rounded-xl text-xs transition-all ${selectedDomain === domain ? `${dc.bg} ${dc.text} ring-2 ring-current ring-opacity-30` : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'}`}>
                  {domain.replace('Controles ', '')} ({count})
                </button>
              );
            })}
            <div className="ml-auto">
              <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-1.5 border border-[#E2E8F0] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] bg-white text-[#64748B]">
                <option value="all">Todos los estados</option>
                <option value="compliant">Cumplidos</option>
                <option value="non-compliant">No Cumplidos</option>
                <option value="in-progress">En Proceso</option>
                <option value="not-evaluated">No Evaluados</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {domains.map((domain) => {
        const controls = controlsByDomain[domain];
        if (!controls || controls.length === 0) return null;
        const dc = DOMAIN_COLORS[domain] || { bg: 'bg-gray-50', text: 'text-gray-700', accent: 'border-gray-200' };
        const domainStats = { compliant: controls.filter((c) => c.status === 'compliant').length, total: controls.length };
        return (
          <div key={domain} className="space-y-3">
            <div className={`flex items-center justify-between px-4 py-3 ${dc.bg} rounded-xl border ${dc.accent}`}>
              <h3 className={`text-sm ${dc.text}`}>{domain}</h3>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#94A3B8]">{domainStats.compliant}/{domainStats.total} cumplidos</span>
                <div className="w-20 bg-white/60 rounded-full h-1.5">
                  <div className="bg-[#22C55E] h-1.5 rounded-full" style={{ width: `${(domainStats.compliant / domainStats.total) * 100}%` }} />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              {controls.map((control) => {
                const statusInfo = STATUS_MAP[control.status as keyof typeof STATUS_MAP] || STATUS_MAP['not-evaluated'];
                const StatusIcon = statusInfo.icon;
                const isExpanded = expandedControl === control.id;
                return (
                  <div key={control.id} className={`bg-white rounded-2xl shadow-sm border transition-all overflow-hidden ${isExpanded ? 'border-[#334155]' : 'border-[#E2E8F0] hover:border-[#CBD5E1]'}`}>
                    <div className="flex items-start gap-4 p-4 cursor-pointer" onClick={() => setExpandedControl(isExpanded ? null : control.id)}>
                      <StatusIcon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${statusInfo.color}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs px-2 py-0.5 bg-[#1E293B] text-white rounded-lg">{control.id}</span>
                          <span className="text-sm text-[#0F172A]">{control.title}</span>
                        </div>
                        {isExpanded && <p className="text-xs text-[#64748B] mt-2">{control.description}</p>}
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className={`hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-xs ${statusInfo.badge}`}>{statusInfo.label}</span>
                        {control.evidences > 0 && (
                          <div className="flex items-center gap-1 text-xs text-[#94A3B8]">
                            <FileText className="w-3.5 h-3.5" /><span>{control.evidences}</span>
                          </div>
                        )}
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {filteredControls.length === 0 && (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-[#E2E8F0] text-center">
          <Shield className="w-12 h-12 text-[#E2E8F0] mx-auto mb-3" />
          <p className="text-[#94A3B8]">No se encontraron controles</p>
        </div>
      )}
    </div>
  );
}
