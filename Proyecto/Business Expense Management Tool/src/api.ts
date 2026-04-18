// src/app/api.ts
// Cliente centralizado para todas las llamadas al backend

const BASE_URL = 'http://localhost:3001/api';

function getToken(): string | null {
  try {
    const session = sessionStorage.getItem('audit_iso_session');
    if (!session) return null;
    return JSON.parse(session).token ?? null;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error en la petición');
  return data as T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: string; name: string; email: string; role: string; companyName?: string } }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    ),
};

// ─── Auditorías ───────────────────────────────────────────────────────────────
export const auditsApi = {
  getAll:  ()          => request<any[]>('/audits'),
  getById: (id: string) => request<any>(`/audits/${id}`),
  create:  (data: any) => request<any>('/audits', { method: 'POST', body: JSON.stringify(data) }),
  update:  (id: string, data: any) => request<any>(`/audits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete:  (id: string) => request<any>(`/audits/${id}`, { method: 'DELETE' }),
};

// ─── Evidencias ───────────────────────────────────────────────────────────────
export const evidencesApi = {
  getAll: () => request<any[]>('/evidences'),

  // Sube el archivo real con multipart/form-data
  create: (data: {
    id: string; name: string; controlId: string; controlTitle: string;
    company: string; uploadedBy: string; fileSize: string; fileType: string;
    file: File;
  }) => {
    const token = getToken();
    const form = new FormData();
    form.append('id', data.id);
    form.append('name', data.name);
    form.append('controlId', data.controlId);
    form.append('controlTitle', data.controlTitle);
    form.append('company', data.company);
    form.append('uploadedBy', data.uploadedBy);
    form.append('fileSize', data.fileSize);
    form.append('fileType', data.fileType);
    form.append('file', data.file);
    return fetch(`${BASE_URL}/evidences`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }).then(async res => {
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error subiendo evidencia');
      return json;
    });
  },

  // URL para abrir el archivo en el navegador (preview inline)
  filePreviewUrl: (id: string) => `${BASE_URL}/evidences/${id}/file`,

  // URL para forzar descarga del archivo real
  fileDownloadUrl: (id: string) => `${BASE_URL}/evidences/${id}/file?download=1`,

  delete: (id: string) => request<any>(`/evidences/${id}`, { method: 'DELETE' }),
};

// ─── Riesgos ──────────────────────────────────────────────────────────────────
export const risksApi = {
  getAll:  ()          => request<any[]>('/risks'),
  create:  (data: any) => request<any>('/risks', { method: 'POST', body: JSON.stringify(data) }),
  update:  (id: string, data: any) => request<any>(`/risks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete:  (id: string) => request<any>(`/risks/${id}`, { method: 'DELETE' }),
};

// ─── Usuarios ─────────────────────────────────────────────────────────────────
export const usersApi = {
  getAll:  ()                          => request<any[]>('/users'),
  create:  (data: any)                 => request<any>('/users',      { method: 'POST',   body: JSON.stringify(data) }),
  update:  (id: string, data: any)     => request<any>(`/users/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
  delete:  (id: string)                => request<any>(`/users/${id}`, { method: 'DELETE' }),
};
