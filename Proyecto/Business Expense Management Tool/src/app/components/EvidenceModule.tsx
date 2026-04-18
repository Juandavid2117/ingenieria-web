import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, Search, Eye, Download, Trash2, Shield, Calendar, X, File, FileSpreadsheet, Archive, Image, CheckCircle2, Building2, AlertCircle } from 'lucide-react';
import { User } from '../App';
import { useAppContext, Evidence } from '../AppContext';
import { evidencesApi } from '../../api';

interface EvidenceModuleProps { user: User; }

const FILE_TYPE_CONFIG = {
  PDF:   { icon: FileText,        bg: 'bg-red-50',     text: 'text-red-600',     badge: 'bg-red-100 text-red-700'       },
  Excel: { icon: FileSpreadsheet, bg: 'bg-emerald-50', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700'},
  Word:  { icon: FileText,        bg: 'bg-blue-50',    text: 'text-blue-600',    badge: 'bg-blue-100 text-blue-700'     },
  ZIP:   { icon: Archive,         bg: 'bg-amber-50',   text: 'text-amber-600',   badge: 'bg-amber-100 text-amber-700'   },
  Image: { icon: Image,           bg: 'bg-purple-50',  text: 'text-purple-600',  badge: 'bg-purple-100 text-purple-700' },
};

function detectFileType(name: string): Evidence['fileType'] {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  if (['pdf'].includes(ext)) return 'PDF';
  if (['xlsx','xls','csv'].includes(ext)) return 'Excel';
  if (['doc','docx'].includes(ext)) return 'Word';
  if (['zip','rar','7z','tar','gz'].includes(ext)) return 'ZIP';
  if (['jpg','jpeg','png','gif','webp','svg'].includes(ext)) return 'Image';
  return 'PDF';
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024*1024) return `${(bytes/1024).toFixed(0)} KB`;
  return `${(bytes/1024/1024).toFixed(1)} MB`;
}

export function EvidenceModule({ user }: EvidenceModuleProps) {
  const { evidences, setEvidences, companies } = useAppContext();
  const isCompany = user.role === 'company';

  const [selectedCompany, setSelectedCompany] = useState<string>(
    isCompany ? (user.companyName || '') : (companies[0] || '')
  );

  const filtered = isCompany
    ? evidences.filter(e => e.company === user.companyName)
    : evidences.filter(e => e.company === selectedCompany);

  const [searchTerm, setSearchTerm] = useState('');
  const [controlFilter, setControlFilter] = useState('all');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [newEvidence, setNewEvidence] = useState({ controlId: '' });
  const [previewEvidence, setPreviewEvidence] = useState<Evidence | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const controls = Array.from(new Set(filtered.map(e => e.controlId))).sort();

  const displayed = filtered.filter(ev => {
    const matchSearch = ev.name.toLowerCase().includes(searchTerm.toLowerCase()) || ev.controlId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchControl = controlFilter === 'all' || ev.controlId === controlFilter;
    return matchSearch && matchControl;
  });

  const stats = {
    total: filtered.length,
    controls: new Set(filtered.map(e => e.controlId)).size,
    thisWeek: filtered.filter(e => e.uploadedAt > new Date(Date.now()-7*24*3600*1000)).length,
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) setSelectedFile(f);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile || !newEvidence.controlId) return;
    setUploading(true);
    setUploadError(null);

    const id = crypto.randomUUID();
    try {
      const saved = await evidencesApi.create({
        id,
        name: selectedFile.name,
        controlId: newEvidence.controlId,
        controlTitle: 'Control asociado',
        company: isCompany ? (user.companyName || '') : selectedCompany,
        uploadedBy: user.email,
        fileSize: formatSize(selectedFile.size),
        fileType: detectFileType(selectedFile.name),
        file: selectedFile,
      });

      const ev: Evidence = {
        ...saved,
        uploadedAt: saved.uploadedAt ? new Date(saved.uploadedAt) : new Date(),
      };

      setEvidences([ev, ...evidences]);
      setSelectedFile(null);
      setNewEvidence({ controlId: '' });
      setUploadSuccess(true);
      setTimeout(() => { setUploadSuccess(false); setShowUploadForm(false); }, 1500);
    } catch (err: any) {
      setUploadError(err.message || 'Error subiendo el archivo');
    } finally {
      setUploading(false);
    }
  };

  // Abre el archivo real en una nueva pestaña (preview inline)
  const handleView = (ev: Evidence) => {
    if (ev.storedFilename) {
      window.open(evidencesApi.filePreviewUrl(ev.id), '_blank');
    } else {
      // Evidencias del seed sin archivo en disco: mostrar modal con info
      setPreviewEvidence(ev);
    }
  };

  // Descarga el archivo real o muestra info si no tiene archivo
  const handleDownload = (ev: Evidence) => {
    if (ev.storedFilename) {
      const a = document.createElement('a');
      a.href = evidencesApi.fileDownloadUrl(ev.id);
      a.download = ev.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      // Evidencias del seed: descarga un txt con la info
      const content = `Evidencia: ${ev.name}\nControl: ${ev.controlId}\nEmpresa: ${ev.company}\nSubido por: ${ev.uploadedBy}\nFecha: ${ev.uploadedAt.toLocaleDateString('es-ES')}\nTamaño: ${ev.fileSize}\n\n[Archivo de demostración — sin archivo real adjunto]`;
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = ev.name.replace(/\.[^/.]+$/, '')+'_info.txt';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await evidencesApi.delete(id);
    } catch (e) { console.error('Error eliminando evidencia:', e); }
    setEvidences(evidences.filter(e => e.id !== id));
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl text-[#0F172A]">Evidencias</h1>
          <p className="text-sm text-[#64748B] mt-1">{isCompany ? `Evidencias de ${user.companyName}` : 'Documentación de soporte para controles ISO 27001'}</p>
        </div>
        <button onClick={() => { setShowUploadForm(!showUploadForm); setUploadError(null); }} className="flex items-center gap-2 bg-[#334155] hover:bg-[#1E293B] text-white px-4 py-2.5 rounded-xl transition-colors text-sm shadow-md">
          <Upload className="w-4 h-4" /> Subir Evidencia
        </button>
      </div>

      {/* Company selector for admin/auditor */}
      {!isCompany && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-[#64748B]" />
            <div>
              <p className="text-sm font-medium text-[#0F172A]">Empresa seleccionada</p>
              <p className="text-xs text-[#94A3B8]">Las evidencias mostradas y subidas corresponden a esta empresa</p>
            </div>
            <select value={selectedCompany} onChange={e => { setSelectedCompany(e.target.value); setControlFilter('all'); }}
              className="ml-auto px-4 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] bg-white min-w-[200px]">
              {companies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[{ label: 'Total Archivos', value: stats.total, color: 'text-[#0F172A]' }, { label: 'Controles con Evidencia', value: stats.controls, color: 'text-[#334155]' }, { label: 'Esta Semana', value: stats.thisWeek, color: 'text-[#22C55E]' }].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
            <p className={`text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-sm text-[#64748B] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Upload Form */}
      {showUploadForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-[#0F172A]">Subir Nueva Evidencia</h3>
              <p className="text-xs text-[#64748B] mt-0.5">Empresa: <span className="font-medium text-[#334155]">{isCompany ? user.companyName : selectedCompany}</span></p>
            </div>
            <button onClick={() => { setShowUploadForm(false); setSelectedFile(null); setUploadError(null); }} className="text-[#94A3B8] hover:text-[#64748B]"><X className="w-5 h-5" /></button>
          </div>
          {uploadSuccess ? (
            <div className="flex flex-col items-center py-8 gap-3">
              <div className="w-14 h-14 bg-[#F0FDF4] rounded-full flex items-center justify-center"><CheckCircle2 className="w-8 h-8 text-[#22C55E]" /></div>
              <p className="text-[#22C55E] font-medium">¡Evidencia subida correctamente!</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${dragOver ? 'border-[#334155] bg-[#F1F5F9]' : selectedFile ? 'border-[#22C55E] bg-[#F0FDF4]' : 'border-[#E2E8F0] hover:border-[#CBD5E1]'}`}>
                <input ref={fileInputRef} type="file" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setSelectedFile(f); }}
                  accept=".pdf,.doc,.docx,.xlsx,.xls,.csv,.zip,.jpg,.jpeg,.png,.gif,.webp" />
                {selectedFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-8 h-8 text-[#22C55E]" />
                    <p className="text-sm text-[#22C55E] font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-[#94A3B8]">{formatSize(selectedFile.size)} — clic para cambiar</p>
                  </div>
                ) : (
                  <>
                    <div className="w-14 h-14 bg-[#F1F5F9] rounded-2xl flex items-center justify-center mx-auto mb-3"><Upload className="w-7 h-7 text-[#94A3B8]" /></div>
                    <p className="text-sm text-[#64748B] mb-1">Arrastre el archivo aquí o</p>
                    <p className="text-sm font-medium text-[#334155]">haga clic para seleccionar</p>
                    <p className="text-xs text-[#CBD5E1] mt-2">PDF, Word, Excel, ZIP, Imágenes — máx. 50 MB</p>
                  </>
                )}
              </div>
              <div>
                <label className="block text-sm text-[#374151] mb-1.5">Control Asociado *</label>
                <input type="text" value={newEvidence.controlId} onChange={e => setNewEvidence({ controlId: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" placeholder="Ej: A.5.1" />
              </div>
              {uploadError && (
                <div className="flex items-center gap-2 p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-sm text-[#DC2626]">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {uploadError}
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={handleUpload} disabled={!selectedFile || !newEvidence.controlId || uploading}
                  className="px-5 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white rounded-xl text-sm transition-colors flex items-center gap-2">
                  {uploading ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Subiendo...</> : 'Subir Evidencia'}
                </button>
                <button onClick={() => { setShowUploadForm(false); setSelectedFile(null); setUploadError(null); }} className="px-5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm transition-colors">Cancelar</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2E8F0]">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar por nombre o control..."
              className="w-full pl-10 pr-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#334155]/20 focus:border-[#334155] transition-all" />
          </div>
          <select value={controlFilter} onChange={e => setControlFilter(e.target.value)} className="px-4 py-2.5 border border-[#E2E8F0] rounded-xl text-sm bg-white">
            <option value="all">Todos los controles</option>
            {controls.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* List */}
      <div className="grid gap-3">
        {displayed.map(ev => {
          const ftConf = FILE_TYPE_CONFIG[ev.fileType] || FILE_TYPE_CONFIG['PDF'];
          const FileIcon = ftConf.icon;
          const hasRealFile = !!ev.storedFilename;
          return (
            <div key={ev.id} className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-4 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className={`w-11 h-11 ${ftConf.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <FileIcon className={`w-5 h-5 ${ftConf.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-[#0F172A] truncate">{ev.name}</p>
                    {hasRealFile && <span className="px-1.5 py-0.5 bg-[#F0FDF4] text-[#16A34A] rounded text-xs flex-shrink-0">Real</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <div className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-[#94A3B8]" /><span className="text-xs text-[#64748B]">{ev.controlId}</span></div>
                    <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#94A3B8]" /><span className="text-xs text-[#94A3B8]">{ev.uploadedAt.toLocaleDateString('es-ES')}</span></div>
                    <span className="text-xs text-[#CBD5E1]">{ev.fileSize}</span>
                    <span className={`hidden sm:inline-flex px-2 py-0.5 rounded text-xs ${ftConf.badge}`}>{ev.fileType}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => handleView(ev)} className="p-2 hover:bg-[#F1F5F9] rounded-xl transition-colors group" title={hasRealFile ? 'Previsualizar archivo' : 'Ver información'}>
                    <Eye className="w-4 h-4 text-[#94A3B8] group-hover:text-[#334155]" />
                  </button>
                  <button onClick={() => handleDownload(ev)} className="p-2 hover:bg-[#F0FDF4] rounded-xl transition-colors group" title={hasRealFile ? 'Descargar archivo' : 'Descargar info'}>
                    <Download className="w-4 h-4 text-[#94A3B8] group-hover:text-[#22C55E]" />
                  </button>
                  <button onClick={() => setDeleteConfirmId(ev.id)} className="p-2 hover:bg-[#FEF2F2] rounded-xl transition-colors group" title="Eliminar">
                    <Trash2 className="w-4 h-4 text-[#94A3B8] group-hover:text-[#EF4444]" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {displayed.length === 0 && (
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-[#E2E8F0] text-center">
            <FileText className="w-12 h-12 text-[#E2E8F0] mx-auto mb-3" />
            <p className="text-[#94A3B8] text-sm">No se encontraron evidencias para {isCompany ? user.companyName : selectedCompany}</p>
          </div>
        )}
      </div>

      {/* Preview Modal — solo para evidencias sin archivo real (seed data) */}
      {previewEvidence && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setPreviewEvidence(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[#0F172A] font-medium">Información del archivo</h3>
              <button onClick={() => setPreviewEvidence(null)} className="p-1.5 hover:bg-[#F1F5F9] rounded-lg text-[#94A3B8]"><X className="w-5 h-5" /></button>
            </div>
            {(() => {
              const ftConf = FILE_TYPE_CONFIG[previewEvidence.fileType] || FILE_TYPE_CONFIG['PDF'];
              const FileIcon = ftConf.icon;
              return (
                <div className="space-y-4">
                  <div className={`w-16 h-16 ${ftConf.bg} rounded-2xl flex items-center justify-center mx-auto`}><FileIcon className={`w-8 h-8 ${ftConf.text}`} /></div>
                  <div className="space-y-2 text-sm">
                    {[{ label: 'Nombre', value: previewEvidence.name }, { label: 'Control', value: previewEvidence.controlId }, { label: 'Empresa', value: previewEvidence.company }, { label: 'Subido por', value: previewEvidence.uploadedBy }, { label: 'Fecha', value: previewEvidence.uploadedAt.toLocaleDateString('es-ES') }, { label: 'Tamaño', value: previewEvidence.fileSize }].map(({ label, value }) => (
                      <div key={label} className="flex justify-between py-2 border-b border-[#F1F5F9]">
                        <span className="text-[#94A3B8]">{label}</span>
                        <span className="text-[#0F172A] text-right max-w-[60%] break-words">{value}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-center text-[#94A3B8]">Este es un registro de demostración sin archivo adjunto.</p>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FEF2F2] flex items-center justify-center mx-auto mb-4"><Trash2 className="w-6 h-6 text-[#EF4444]" /></div>
            <h3 className="text-[#0F172A] font-medium mb-2">¿Eliminar evidencia?</h3>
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
