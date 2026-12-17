import type { Administrator, AdministrativeDocument, Deadline, Organization, ChangeRequest, ContactInfo, Procedure } from '@orgaone/types';

function day(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

export const admin: Administrator = {
  id: 1, firstName: 'Alex', lastName: 'Martin', email: 'alex@example.com',
  role: 'admin', accountType: 'personal', isActive: true, permissions: ['read_documents', 'manage_documents'],
};

export const contact: ContactInfo = {
  address: '12 rue des Lilas, 33000 Bordeaux (fictif)',
  email: admin.email,
  phone: '0600000000',
};

export const documents: AdministrativeDocument[] = [
  { id: 1, title: 'Justificatif de domicile', category: 'housing', ownerId: 1, createdAt: day(-1) },
  { id: 2, title: 'Carte nationale d’identité', category: 'identity', ownerId: 1, createdAt: day(-3) },
  { id: 3, title: 'Attestation d’assurance maladie', category: 'health', ownerId: 1, createdAt: day(-5) },
  { id: 4, title: 'Avis d’imposition', category: 'finance', ownerId: 1, createdAt: day(-8) },
];

export const deadlines: Deadline[] = [
  { id: 1, title: 'Renouveler le justificatif de domicile', dueDate: day(5), status: 'pending', userId: 1 },
  { id: 2, title: 'Vérifier le renouvellement de l’assurance', dueDate: day(12), status: 'in_progress', userId: 1 },
  { id: 3, title: 'Mettre à jour le dossier administratif', dueDate: day(19), status: 'pending', userId: 1 },
];

export const organizations: Organization[] = [
  { id: 1, name: 'Assurance maladie', email: 'assurance@example.com', changeTypes: ['address', 'email', 'phone'] },
  { id: 2, name: 'CAF', email: 'caf@example.com', changeTypes: ['address', 'email'] },
  { id: 3, name: 'Impôts', email: 'impots@example.com', changeTypes: ['address', 'email'] },
  { id: 4, name: 'Banque', email: 'banque@example.com', changeTypes: ['address', 'phone'] },
];

export const changes: ChangeRequest[] = [{
  id: 1, type: 'address', title: 'Changement d’adresse', value: contact.address, createdAt: day(-2),
  targets: organizations.map(org => ({
    id: org.id, organizationId: org.id, organizationName: org.name,
    status: org.id === 1 ? 'completed' : 'pending',
  })),
}];

export const procedures: Procedure[] = [
  { id: 1, title: 'Mettre à jour son dossier', organizationId: 1, userId: 1, status: 'in_progress' },
];
