import type { AdministrativeDocument, DashboardData, DocumentCategory } from '@orgaone/types';

export type Page = 'dashboard' | 'documents' | 'deadlines' | 'calendar' | 'updateonce' | 'notifications' | 'search' | 'settings';
export type CategoryFilter = 'all' | DocumentCategory;
export interface PageProps {
  data: DashboardData;
  refresh: () => void;
  navigate: (page: Page) => void;
}
export interface DocumentFormProps {
  document: AdministrativeDocument | null;
  onSaved: () => void;
  onCancel: () => void;
}
