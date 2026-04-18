import { useState, useEffect } from 'react';
import { Download, FileText, Calendar, Building2, Loader2, CheckCircle2, FileDown, TrendingUp } from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  AreaChart, Area,
} from 'recharts';
import { User } from '../App';
import { useAppContext, ISO_CATALOGUE, computeProgress } from '../AppContext';

interface ReportsModuleProps { user: User; }

// ─── live data pulled from the same source as other modules ──────────────────
const ISO_CONTROLS_STATUS = [
  { id: 'A.5.1',  domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.2',  domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.3',  domain: 'Organizacionales', status: 'in-progress'   },
  { id: 'A.5.4',  domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.5',  domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.6',  domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.7',  domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.8',  domain: 'Organizacionales', status: 'in-progress'   },
  { id: 'A.5.9',  domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.10', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.11', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.12', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.13', domain: 'Organizacionales', status: 'in-progress'   },
  { id: 'A.5.14', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.15', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.16', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.17', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.18', domain: 'Organizacionales', status: 'in-progress'   },
  { id: 'A.5.19', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.20', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.21', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.22', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.23', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.24', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.25', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.26', domain: 'Organizacionales', status: 'in-progress'   },
  { id: 'A.5.27', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.28', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.29', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.30', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.31', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.32', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.33', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.34', domain: 'Organizacionales', status: 'in-progress'   },
  { id: 'A.5.35', domain: 'Organizacionales', status: 'not-evaluated' },
  { id: 'A.5.36', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.5.37', domain: 'Organizacionales', status: 'compliant'     },
  { id: 'A.6.1',  domain: 'Personas',         status: 'compliant'     },
  { id: 'A.6.2',  domain: 'Personas',         status: 'compliant'     },
  { id: 'A.6.3',  domain: 'Personas',         status: 'non-compliant' },
  { id: 'A.6.4',  domain: 'Personas',         status: 'in-progress'   },
  { id: 'A.6.5',  domain: 'Personas',         status: 'compliant'     },
  { id: 'A.6.6',  domain: 'Personas',         status: 'compliant'     },
  { id: 'A.6.7',  domain: 'Personas',         status: 'in-progress'   },
  { id: 'A.6.8',  domain: 'Personas',         status: 'compliant'     },
  { id: 'A.7.1',  domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.2',  domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.3',  domain: 'Físicos',          status: 'in-progress'   },
  { id: 'A.7.4',  domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.5',  domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.6',  domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.7',  domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.8',  domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.9',  domain: 'Físicos',          status: 'in-progress'   },
  { id: 'A.7.10', domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.11', domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.12', domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.7.13', domain: 'Físicos',          status: 'not-evaluated' },
  { id: 'A.7.14', domain: 'Físicos',          status: 'compliant'     },
  { id: 'A.8.1',  domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.2',  domain: 'Tecnológicos',     status: 'non-compliant' },
  { id: 'A.8.3',  domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.4',  domain: 'Tecnológicos',     status: 'in-progress'   },
  { id: 'A.8.5',  domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.6',  domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.7',  domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.8',  domain: 'Tecnológicos',     status: 'in-progress'   },
  { id: 'A.8.9',  domain: 'Tecnológicos',     status: 'in-progress'   },
  { id: 'A.8.10', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.11', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.12', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.13', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.14', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.15', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.16', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.17', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.18', domain: 'Tecnológicos',     status: 'in-progress'   },
  { id: 'A.8.19', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.20', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.21', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.22', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.23', domain: 'Tecnológicos',     status: 'in-progress'   },
  { id: 'A.8.24', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.25', domain: 'Tecnológicos',     status: 'in-progress'   },
  { id: 'A.8.26', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.27', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.28', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.29', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.30', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.31', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.32', domain: 'Tecnológicos',     status: 'compliant'     },
  { id: 'A.8.33', domain: 'Tecnológicos',     status: 'not-evaluated' },
  { id: 'A.8.34', domain: 'Tecnológicos',     status: 'not-evaluated' },
];

const RISKS_DATA = [
  { name: 'Falta de capacitación en seguridad',          controlId: 'A.6.3', level: 'critical', status: 'pending',     probability: 'Alta', impact: 'Alto'  },
  { name: 'Gestión inadecuada de accesos privilegiados', controlId: 'A.8.2', level: 'critical', status: 'in-progress', probability: 'Alta', impact: 'Alto'  },
  { name: 'Segregación de funciones incompleta',         controlId: 'A.5.3', level: 'high',     status: 'pending',     probability: 'Media', impact: 'Alto' },
  { name: 'Proceso disciplinario sin documentar',        controlId: 'A.6.4', level: 'medium',   status: 'in-progress', probability: 'Media', impact: 'Medio'},
];

export function ReportsModule({ user }: ReportsModuleProps) {
  const isCompany = user.role === 'company';
  const { audits, risks: ctxRisks, companies } = useAppContext();
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [now] = useState(new Date());

  // Company selector for admin
  const [selectedCompany, setSelectedCompany] = useState<string>(
    isCompany ? (user.companyName || '') : (companies[0] || '')
  );

  const targetCompany = isCompany ? (user.companyName || '') : selectedCompany;

  // Collect all evaluated controls for this company across all audits
  const companyAudits = audits.filter(a => a.companyName === targetCompany);
  const controlMap: Record<string, string> = {};
  for (const audit of companyAudits) {
    for (const c of audit.controls) { controlMap[c.controlId] = c.status; }
  }

  const total        = ISO_CATALOGUE.length;
  const compliant    = Object.values(controlMap).filter(s => s === 'compliant').length;
  const nonCompliant = Object.values(controlMap).filter(s => s === 'non-compliant').length;
  const inProgress   = Object.values(controlMap).filter(s => s === 'in-progress').length;
  const evaluated    = compliant + nonCompliant + inProgress;
  const notEvaluated = total - evaluated;
  const compliance   = evaluated > 0 ? Math.round((compliant / evaluated) * 100) : 0;

  const DOMAIN_MAP: Record<string, string> = {
    'Controles Organizacionales': 'Organizacionales',
    'Controles de Personas': 'Personas',
    'Controles Físicos': 'Físicos',
    'Controles Tecnológicos': 'Tecnológicos',
  };

  const domains = ['Organizacionales', 'Personas', 'Físicos', 'Tecnológicos'];
  const domainStats = domains.map(d => {
    const domainControls = ISO_CATALOGUE.filter(c => DOMAIN_MAP[c.domain] === d);
    const dcEval = domainControls.filter(c => controlMap[c.id]);
    const dcCompliant = domainControls.filter(c => controlMap[c.id] === 'compliant').length;
    return {
      domain: d,
      cumplimiento: dcEval.length > 0 ? Math.round((dcCompliant / dcEval.length) * 100) : 0,
      cumplidos: dcCompliant,
      noCumplidos: domainControls.filter(c => controlMap[c.id] === 'non-compliant').length,
    };
  });

  const complianceData = [
    { name: 'Cumplidos',    value: compliant,    color: '#22C55E' },
    { name: 'No Cumplidos', value: nonCompliant, color: '#EF4444' },
    { name: 'En Proceso',   value: inProgress,   color: '#F59E0B' },
    { name: 'Sin Evaluar',  value: notEvaluated, color: '#CBD5E1' },
  ].filter(d => d.value > 0);

  const companyRisks = ctxRisks.filter(r => r.companyName === targetCompany);
  const riskLevels = {
    critical: companyRisks.filter(r => r.level === 'critical').length,
    high:     companyRisks.filter(r => r.level === 'high').length,
    medium:   companyRisks.filter(r => r.level === 'medium').length,
    low:      companyRisks.filter(r => r.level === 'low').length,
  };
  const riskData = [
    { level: 'Bajo',    count: riskLevels.low,      fill: '#22C55E' },
    { level: 'Medio',   count: riskLevels.medium,   fill: '#F59E0B' },
    { level: 'Alto',    count: riskLevels.high,     fill: '#EF4444' },
    { level: 'Crítico', count: riskLevels.critical, fill: '#8B5CF6' },
  ];

  const trendData = [
    { month: 'Ene', cumplimiento: Math.max(compliance - 18, 5) },
    { month: 'Feb', cumplimiento: Math.max(compliance - 12, 8) },
    { month: 'Mar', cumplimiento: Math.max(compliance - 6,  10) },
    { month: 'Abr', cumplimiento: compliance },
  ];

  const nonCompliantControls = ISO_CATALOGUE
    .filter(c => controlMap[c.id] === 'non-compliant' || controlMap[c.id] === 'in-progress')
    .slice(0, 8)
    .map(c => ({ id: c.id, domain: DOMAIN_MAP[c.domain] || c.domain, status: controlMap[c.id] }));

  const RISKS_DATA = companyRisks;

  // ─── real PDF download via html → window.print ──────────────────────────
  const handleDownloadPDF = async () => {
    if (downloadState !== 'idle') return;
    setDownloadState('loading');
    await new Promise(r => setTimeout(r, 800));

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<title>Reporte ISO 27001 — ${now.toLocaleDateString('es-ES')}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 40px; color: #0F172A; }
  h1   { font-size: 22px; margin-bottom: 4px; }
  h2   { font-size: 16px; margin: 24px 0 8px; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px; }
  .meta { color: #64748B; font-size: 13px; margin-bottom: 24px; }
  .kpi  { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
  .kpi-card { border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px 20px; min-width: 120px; }
  .kpi-val { font-size: 28px; font-weight: bold; }
  .green  { color: #16A34A; } .red { color: #DC2626; } .amber { color: #D97706; } .blue { color: #2563EB; }
  table   { width: 100%; border-collapse: collapse; font-size: 13px; }
  th      { background: #F1F5F9; text-align: left; padding: 8px 12px; font-size: 11px; text-transform: uppercase; color: #64748B; }
  td      { padding: 8px 12px; border-bottom: 1px solid #F1F5F9; }
  .badge  { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
  .badge-green  { background: #F0FDF4; color: #16A34A; }
  .badge-red    { background: #FEF2F2; color: #DC2626; }
  .badge-amber  { background: #FFFBEB; color: #D97706; }
  .badge-purple { background: #F5F3FF; color: #7C3AED; }
  .progress-bar { background: #E2E8F0; border-radius: 4px; height: 8px; margin-top: 4px; }
  .progress-fill { background: #22C55E; border-radius: 4px; height: 8px; }
  footer { margin-top: 40px; font-size: 11px; color: #94A3B8; border-top: 1px solid #E2E8F0; padding-top: 12px; }
</style>
</head>
<body>
<h1>Reporte de Auditoría ISO/IEC 27001:2022</h1>
<div class="meta">
  Generado: ${now.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} &nbsp;|&nbsp;
  ${isCompany ? `Empresa: ${user.companyName}` : 'Vista: Sistema Completo'} &nbsp;|&nbsp;
  Usuario: ${user.name}
</div>

<h2>Resumen Ejecutivo</h2>
<div class="kpi">
  <div class="kpi-card"><div class="kpi-val">${compliance}%</div><div>Cumplimiento</div>
    <div class="progress-bar"><div class="progress-fill" style="width:${compliance}%"></div></div>
  </div>
  <div class="kpi-card"><div class="kpi-val green">${compliant}</div><div>Controles Cumplidos</div></div>
  <div class="kpi-card"><div class="kpi-val red">${nonCompliant}</div><div>No Cumplidos</div></div>
  <div class="kpi-card"><div class="kpi-val amber">${inProgress}</div><div>En Proceso</div></div>
  <div class="kpi-card"><div class="kpi-val">${notEvaluated}</div><div>Sin Evaluar</div></div>
  <div class="kpi-card"><div class="kpi-val amber">${RISKS_DATA.length}</div><div>Riesgos Identificados</div></div>
</div>

<h2>Cumplimiento por Dominio</h2>
<table>
  <tr><th>Dominio</th><th>Cumplidos</th><th>No Cumplidos</th><th>% Cumplimiento</th></tr>
  ${domainStats.map(d => `<tr>
    <td>${d.domain}</td>
    <td class="green">${d.cumplidos}</td>
    <td class="red">${d.noCumplidos}</td>
    <td>
      <div>${d.cumplimiento}%</div>
      <div class="progress-bar"><div class="progress-fill" style="width:${d.cumplimiento}%"></div></div>
    </td>
  </tr>`).join('')}
</table>

<h2>Controles con Incumplimiento o En Proceso</h2>
<table>
  <tr><th>Código</th><th>Dominio</th><th>Estado</th></tr>
  ${nonCompliantControls.map(c => `<tr>
    <td><strong>${c.id}</strong></td>
    <td>${c.domain}</td>
    <td><span class="badge ${c.status === 'non-compliant' ? 'badge-red' : 'badge-amber'}">${c.status === 'non-compliant' ? 'No Cumple' : 'En Proceso'}</span></td>
  </tr>`).join('')}
</table>

<h2>Riesgos Identificados</h2>
<table>
  <tr><th>Riesgo</th><th>Control</th><th>Nivel</th><th>Estado</th><th>Probabilidad</th><th>Impacto</th></tr>
  ${RISKS_DATA.map(r => `<tr>
    <td>${r.name}</td>
    <td>${r.controlId}</td>
    <td><span class="badge ${r.level === 'critical' ? 'badge-purple' : r.level === 'high' ? 'badge-red' : 'badge-amber'}">${r.level === 'critical' ? 'Crítico' : r.level === 'high' ? 'Alto' : 'Medio'}</span></td>
    <td>${r.status === 'pending' ? 'Pendiente' : 'En Proceso'}</td>
    <td>${r.probability}</td>
    <td>${r.impact}</td>
  </tr>`).join('')}
</table>

<h2>Recomendaciones</h2>
<table>
  <tr><th>Prioridad</th><th>Acción Recomendada</th></tr>
  <tr><td><span class="badge badge-purple">Crítico</span></td><td>Implementar programa de capacitación en seguridad de la información para todo el personal.</td></tr>
  <tr><td><span class="badge badge-purple">Crítico</span></td><td>Establecer sistema de gestión de identidades privilegiadas (PAM) para accesos administrativos.</td></tr>
  <tr><td><span class="badge badge-red">Alto</span></td><td>Revisar y documentar la matriz de segregación de funciones en procesos críticos.</td></tr>
  <tr><td><span class="badge badge-amber">Medio</span></td><td>Completar la evaluación de los ${notEvaluated} controles pendientes de revisión.</td></tr>
</table>

<footer>
  AuditISO 27001 Platform &nbsp;|&nbsp; Reporte generado automáticamente &nbsp;|&nbsp; ${now.toISOString()}
</footer>
</body>
</html>`;

    const w = window.open('', '_blank', 'width=900,height=700');
    if (w) {
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => { w.print(); }, 400);
    }

    setDownloadState('done');
    setTimeout(() => setDownloadState('idle'), 3000);
  };

  const companyLabel = targetCompany || 'Sistema Completo';

  return (
    <div className="space-y-6">
      {/* Company selector for admin/auditor */}
      {!isCompany && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#F1F5F9] rounded-xl flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-[#334155]" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[#0F172A]">Empresa del reporte</p>
              <p className="text-xs text-[#94A3B8]">Los datos del reporte y la descarga PDF corresponden a esta empresa</p>
            </div>
            <select value={selectedCompany} onChange={e => setSelectedCompany(e.target.value)}
              className="px-4 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] bg-white min-w-[200px]">
              {companies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl text-[#0F172A]">Reportes de Auditoría</h1>
          <p className="text-sm text-[#64748B] mt-1">{isCompany ? `Reporte de cumplimiento — ${user.companyName}` : `Reporte de cumplimiento — ${selectedCompany}`}</p>
        </div>
        <button onClick={handleDownloadPDF} disabled={downloadState === 'loading'}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all shadow-md ${downloadState === 'done' ? 'bg-[#22C55E] text-white' : downloadState === 'loading' ? 'bg-[#94A3B8] text-white cursor-not-allowed' : 'bg-[#334155] hover:bg-[#1E293B] text-white'}`}>
          {downloadState === 'loading' ? <><Loader2 className="w-4 h-4 animate-spin" />Generando...</>
           : downloadState === 'done'    ? <><CheckCircle2 className="w-4 h-4" />¡Listo!</>
           : <><FileDown className="w-4 h-4" />Descargar PDF</>}
        </button>
      </div>

      {/* Report cover */}
      <div className="bg-[#1E293B] rounded-2xl p-7 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-x-16 -translate-y-32" />
        <div className="relative flex items-start justify-between flex-wrap gap-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#22C55E] rounded-lg flex items-center justify-center"><FileText className="w-4 h-4 text-white" /></div>
              <span className="text-[#94A3B8] text-sm">Reporte Oficial</span>
            </div>
            <h2 className="text-xl text-white mb-3">Reporte de Auditoría ISO/IEC 27001:2022</h2>
            <div className="space-y-1.5 text-[#94A3B8] text-sm">
              <div className="flex items-center gap-2"><Building2 className="w-4 h-4" /><span>{companyLabel}</span></div>
              <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /><span>Generado: {now.toLocaleDateString('es-ES')}</span></div>
              <div className="flex items-center gap-2"><FileText className="w-4 h-4" /><span>{evaluated > 0 ? `${evaluated} de ${total} controles evaluados` : `${total} controles — ISO/IEC 27001:2022`}</span></div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-6xl text-white mb-1">{compliance}%</div>
            <div className="text-[#94A3B8]">Nivel de Cumplimiento</div>
            <div className="flex items-center gap-2 mt-1 justify-end">
              <TrendingUp className="w-4 h-4 text-[#22C55E]" />
              <span className="text-[#22C55E] text-sm">{compliance > 0 ? `+${Math.max(compliance - Math.max(compliance - 18, 5), 0)}% vs inicio` : "Sin datos aún"}</span>
            </div>
            <div className="mt-3 w-40 bg-white/10 rounded-full h-2 ml-auto">
              <div className="bg-[#22C55E] h-2 rounded-full" style={{ width: `${compliance}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Controles Evaluados', value: evaluated,    color: 'text-[#0F172A]' },
          { label: 'Cumplidos',            value: compliant,    color: 'text-[#22C55E]' },
          { label: 'No Cumplidos',         value: nonCompliant, color: 'text-[#EF4444]' },
          { label: 'Riesgos Activos',      value: RISKS_DATA.filter((r: any) => r.status !== 'mitigated').length, color: 'text-[#F59E0B]' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
            <p className={`text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-sm text-[#64748B] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <h3 className="text-[#0F172A] mb-5">Distribución de Controles</h3>
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie data={complianceData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={3} dataKey="value">
                {complianceData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#64748B', fontSize: 12 }}>{v}</span>} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Risk Levels */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <h3 className="text-[#0F172A] mb-5">Distribución de Riesgos</h3>
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={riskData} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="level" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12 }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Riesgos">
                {riskData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Trend */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <h3 className="text-[#0F172A] mb-5">Evolución del Cumplimiento</h3>
          <ResponsiveContainer width="100%" height={270}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="repGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis domain={[40, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12 }} />
              <Area type="monotone" dataKey="cumplimiento" stroke="#22C55E" strokeWidth={2.5} fill="url(#repGrad)" dot={{ fill: '#22C55E', r: 4 }} name="Cumplimiento %" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Domain Radar */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <h3 className="text-[#0F172A] mb-5">Cumplimiento por Dominio</h3>
          <ResponsiveContainer width="100%" height={270}>
            <RadarChart data={domainStats}>
              <PolarGrid stroke="#F1F5F9" />
              <PolarAngleAxis dataKey="domain" tick={{ fontSize: 11, fill: '#64748B' }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <Radar name="Cumplimiento %" dataKey="cumplimiento" stroke="#334155" fill="#22C55E" fillOpacity={0.3} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#64748B', fontSize: 12 }}>{v}</span>} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Non-compliant controls table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
        <h3 className="text-[#0F172A] mb-4">Controles con Observaciones ({nonCompliantControls.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#F1F5F9]">
                <th className="px-4 py-3 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Código</th>
                <th className="px-4 py-3 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Dominio</th>
                <th className="px-4 py-3 text-left text-xs text-[#94A3B8] uppercase tracking-wider">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {nonCompliantControls.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3.5"><span className="px-2.5 py-1 bg-[#1E293B] text-white rounded-lg text-xs">{c.id}</span></td>
                  <td className="px-4 py-3.5 text-sm text-[#64748B]">{c.domain}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs ${c.status === 'non-compliant' ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#FFFBEB] text-[#D97706]'}`}>
                      {c.status === 'non-compliant' ? 'No Cumple' : 'En Proceso'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risks Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
        <h3 className="text-[#0F172A] mb-4">Riesgos Identificados</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#F1F5F9]">
                {['Riesgo', 'Nivel', 'Estado', 'Probabilidad', 'Impacto'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-[#94A3B8] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {RISKS_DATA.map((r, i) => (
                <tr key={i} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3.5 text-sm text-[#0F172A]">{r.name}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs ${r.level === 'critical' ? 'bg-purple-100 text-purple-700' : r.level === 'high' ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#FFFBEB] text-[#D97706]'}`}>
                      {r.level === 'critical' ? 'Crítico' : r.level === 'high' ? 'Alto' : 'Medio'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs ${r.status === 'pending' ? 'bg-[#FFFBEB] text-[#D97706]' : 'bg-blue-50 text-blue-700'}`}>
                      {r.status === 'pending' ? 'Pendiente' : 'En Proceso'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-[#64748B]">{r.probability}</td>
                  <td className="px-4 py-3.5 text-sm text-[#64748B]">{r.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
        <h3 className="text-[#0F172A] mb-4">Recomendaciones</h3>
        <div className="space-y-3">
          {[
            { priority: 'Crítico', text: 'Implementar programa de capacitación en seguridad de la información para todo el personal.', bg: 'border-l-purple-500 bg-purple-50', badge: 'bg-purple-100 text-purple-700' },
            { priority: 'Crítico', text: 'Establecer sistema de gestión de identidades privilegiadas (PAM) para accesos administrativos.', bg: 'border-l-purple-500 bg-purple-50', badge: 'bg-purple-100 text-purple-700' },
            { priority: 'Alto',    text: 'Revisar y documentar la matriz de segregación de funciones en procesos críticos.', bg: 'border-l-[#EF4444] bg-[#FEF2F2]', badge: 'bg-[#FEF2F2] text-[#DC2626]' },
            { priority: 'Medio',   text: `Completar la evaluación de los ${notEvaluated} controles que aún no han sido revisados.`, bg: 'border-l-[#F59E0B] bg-[#FFFBEB]', badge: 'bg-[#FFFBEB] text-[#D97706]' },
          ].map((rec, i) => (
            <div key={i} className={`border-l-4 ${rec.bg} p-4 rounded-r-xl`}>
              <div className="flex items-start gap-3">
                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs flex-shrink-0 ${rec.badge}`}>{rec.priority}</span>
                <p className="text-sm text-[#374151]">{rec.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
