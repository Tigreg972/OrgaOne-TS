// 1. Type Alias et types primitifs.
export type ID = number;
export type Email = string;
export type ISODate = string;

// 2. Unions : valeurs autorisées.
export type Role = 'admin' | 'user';
export type AccountType = 'personal' | 'family' | 'professional' | 'business';
export type DocumentCategory = 'identity' | 'health' | 'housing' | 'finance' | 'other';
export type Status = 'pending' | 'in_progress' | 'completed';
export type Permission = 'read_documents' | 'manage_documents' | 'manage_users';

// 3. Interfaces : modèles métier.
export interface User {
  id: ID;
  firstName: string;
  lastName: string;
  email: Email;
  role: Role;
  accountType: AccountType;
  isActive: boolean;
}

export interface AdministrativeDocument {
  id: ID;
  title: string;
  category: DocumentCategory;
  ownerId: ID;
  createdAt: ISODate;
  attachment?: DocumentAttachment;
}

export interface Deadline {
  id: ID;
  title: string;
  dueDate: ISODate;
  status: Status;
  userId: ID;
}

export interface Organization {
  id: ID;
  name: string;
  email: Email;
  changeTypes: ChangeType[];
}

export interface Procedure {
  id: ID;
  title: string;
  organizationId: ID;
  userId: ID;
  status: Status;
}

// 4. Intersections : combiner des structures.
export type Administrator = User & {
  role: 'admin';
  permissions: Permission[];
};

export type DocumentWithDeadline = AdministrativeDocument & {
  deadline: Deadline;
};

export type ProcedureWithOrganization = Procedure & {
  organization: Organization;
};

// 5. Contrats API partagés.
export interface AppInfo {
  appName: string;
  version: number;
  isActive: boolean;
}

export interface DashboardData extends AppInfo {
  user: User;
  documents: AdministrativeDocument[];
  deadlines: Deadline[];
  organizations: Organization[];
  procedures: Procedure[];
  contact: ContactInfo;
  changes: ChangeRequest[];
}

// 6. Types utilitaires : une seule définition du document.
export type CreateDocument = Pick<AdministrativeDocument, 'title' | 'category'> & {
  file?: FileInput;
};
export type UpdateDocument = Partial<Pick<AdministrativeDocument, 'title' | 'category'>>;
export type NewDocument = Omit<AdministrativeDocument, 'id'>;

// Coffre documentaire : les octets ne font pas partie du tableau de bord.
export type FileMime = 'application/pdf' | 'image/png' | 'image/jpeg';
export interface DocumentAttachment {
  name: string;
  mime: FileMime;
  size: number;
}
export interface FileInput {
  name: string;
  mime: FileMime;
  base64: string;
}

// Calendrier et UpdateOnce.
export type CreateDeadline = Pick<Deadline, 'title' | 'dueDate'>;
export type UpdateDeadline = Partial<Pick<Deadline, 'title' | 'dueDate' | 'status'>>;
export type ChangeType = 'address' | 'email' | 'phone';
export interface ContactInfo {
  address: string;
  email: Email;
  phone: string;
}
export type TargetStatus = Status | 'skipped';
export interface ChangeTarget {
  id: ID;
  organizationId: ID;
  organizationName: string;
  status: TargetStatus;
}
export interface ChangeRequest {
  id: ID;
  type: ChangeType;
  title: string;
  value: string;
  createdAt: ISODate;
  targets: ChangeTarget[];
}
export type CreateChange = Pick<ChangeRequest, 'type' | 'value'>;
export type UpdateTarget = Pick<ChangeTarget, 'status'>;
