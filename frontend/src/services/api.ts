import type { AdministrativeDocument, CreateDocument, UpdateDocument, ID, DashboardData, Deadline, CreateDeadline, UpdateDeadline, ChangeRequest, CreateChange, UpdateTarget } from '@orgaone/types';
import { isDashboard, isDocument, isDeadline, isChange } from './validation';

/** Un générique pour lire et vérifier plusieurs modèles de réponse. */
async function request<T>(path: string, guard: (value: unknown) => value is T, options?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, options);
  const data: unknown = await response.json();
  if (!response.ok) {
    if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') throw new Error(data.message);
    throw new Error('Erreur HTTP ' + response.status);
  }
  if (!guard(data)) throw new Error('Réponse API invalide');
  return data;
}

function json(method: string, body: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

export function getDashboard(signal: AbortSignal): Promise<DashboardData> {
  return request('/dashboard', isDashboard, { signal });
}
export function saveDocument(input: CreateDocument | UpdateDocument, id: ID | null): Promise<AdministrativeDocument> {
  return request(id === null ? '/documents' : '/documents/' + id, isDocument, json(id === null ? 'POST' : 'PATCH', input));
}
export async function removeDocument(id: ID): Promise<void> {
  const response = await fetch('/api/documents/' + id, { method: 'DELETE' });
  if (!response.ok) throw new Error('Suppression impossible');
}
export function createDeadline(input: CreateDeadline): Promise<Deadline> {
  return request('/deadlines', isDeadline, json('POST', input));
}
export function updateDeadline(id: ID, input: UpdateDeadline): Promise<Deadline> {
  return request('/deadlines/' + id, isDeadline, json('PATCH', input));
}
export function createChange(input: CreateChange): Promise<ChangeRequest> {
  return request('/changes', isChange, json('POST', input));
}
export function updateTarget(id: ID, targetId: ID, input: UpdateTarget): Promise<ChangeRequest> {
  return request('/changes/' + id + '/targets/' + targetId, isChange, json('PATCH', input));
}
