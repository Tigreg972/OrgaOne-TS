import type { CreateDocument, UpdateDocument, NewDocument, Administrator, AdministrativeDocument, DashboardData, DocumentCategory, ID, Role, Status, User } from '../index';

const id: ID = 1;
const role: Role = 'user';
const user: User = { id, role, firstName: 'Alex', lastName: 'Demo', email: 'alex@example.com', accountType: 'personal', isActive: true };
const admin: Administrator = { ...user, role: 'admin', permissions: ['read_documents'] };
const document: AdministrativeDocument = { id, title: 'Document', category: 'housing', ownerId: id, createdAt: '2026-12-16' };
const dashboard: DashboardData = { appName: 'OrgaOne', version: 1, isActive: true, user, documents: [document], deadlines: [], organizations: [], procedures: [], contact: { address: "Adresse fictive", email: user.email, phone: "0600000000" }, changes: [] };
const response: DashboardData = dashboard;
void admin;
void response;

// Le compilateur doit refuser les exemples suivants. Si une erreur disparaît,
// La directive @ts-expect-error déclenche lui-même une erreur de compilation.
// @ts-expect-error Un identifiant est un nombre.
const invalidId: ID = '1';
// @ts-expect-error Ce rôle n'existe pas.
const invalidRole: Role = 'visitor';
// @ts-expect-error Ce statut n'existe pas.
const invalidStatus: Status = 'done';
// @ts-expect-error Cette catégorie n'existe pas.
const invalidCategory: DocumentCategory = 'random';
// @ts-expect-error Un administrateur doit posséder des permissions.
const invalidAdmin: Administrator = { ...user, role: 'admin' };
// @ts-expect-error Le tableau de bord ne peut pas être remplacé par un utilisateur.
const invalidResponse: DashboardData = user;

const create: CreateDocument = { title: 'Carte nationale', category: 'identity' };
const update: UpdateDocument = { title: 'Nouveau titre' };
const newDocument: NewDocument = { ...create, ownerId: id, createdAt: '2026-12-17' };
void update;
void newDocument;

// @ts-expect-error L'identifiant est produit par le backend.
const wrongCreate: CreateDocument = { title: 'Titre', category: 'identity', id: 5 };
// @ts-expect-error Le propriétaire n'est pas modifiable via ce contrat.
const wrongUpdate: UpdateDocument = { ownerId: 2 };
