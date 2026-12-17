import type { ReactNode } from 'react';
import type { ChangeRequest, ChangeType, DocumentCategory, TargetStatus } from '@orgaone/types';
import { Icon } from './icons';

export const categories: Record<DocumentCategory, string> = {
  identity: 'Identité', health: 'Santé', housing: 'Logement', finance: 'Finances', other: 'Autre',
};
export const statusLabels: Record<TargetStatus, string> = {
  pending: 'À faire', in_progress: 'En cours', completed: 'Terminé', skipped: 'Non concerné',
};
export const changeLabels: Record<ChangeType, string> = {
  address: 'Adresse postale', email: 'Adresse email', phone: 'Téléphone',
};

export function dateLabel(value: string): string {
  return new Date(value + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function progress(change: ChangeRequest): number {
  return change.targets.length === 0 ? 0 : Math.round(100 * change.targets.filter(target => target.status === 'completed' || target.status === 'skipped').length / change.targets.length);
}
export function Badge({ status }: { status: TargetStatus }) {
  return <span className={'badge ' + status}>{statusLabels[status]}</span>;
}
export function PageTitle({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="page-title"><div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="actions">{children}</div></div>;
}
export function Empty({ text }: { text: string }) {
  return <div className="empty"><Icon name="documents" size={27}/><p>{text}</p></div>;
}
export function ErrorMessage({ message }: { message: string }) {
  return message ? <p className="error" role="alert">{message}</p> : null;
}
