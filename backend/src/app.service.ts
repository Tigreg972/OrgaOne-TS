import type { AdministrativeDocument, DashboardData, User, CreateDocument, UpdateDocument, NewDocument, ID, Deadline, CreateDeadline, UpdateDeadline, ChangeRequest, CreateChange, UpdateTarget, ChangeType, DocumentAttachment } from '@orgaone/types';
import type { DemoStore } from './types/store';

const changeTitles: Record<ChangeType, string> = {
  address: 'Changement d’adresse', email: 'Changement d’email', phone: 'Changement de téléphone',
};

/** Cas d’usage du projet, indépendants du framework HTTP. */
export class AppService {
  private files = new Map<ID, Buffer>();

  constructor(private readonly store: DemoStore) {}

  getHello(): User {
    const { permissions, ...user } = this.store.admin;
    return { ...user, email: this.store.contact.email };
  }

  /** Rassemble les informations du tableau de bord. */
  getDashboard(): DashboardData {
    return {
      appName: 'OrgaOne', version: 2, isActive: true,
      user: this.getHello(), contact: this.store.contact,
      documents: this.store.documents.findAll(),
      deadlines: this.store.deadlines.findAll(),
      organizations: this.store.organizations.findAll(),
      procedures: this.store.procedures,
      changes: this.store.changes.findAll(),
    };
  }

  /**
   * Crée un document et conserve le fichier facultatif en mémoire.
   * @param input - Données déjà validées.
   * @returns Le document enregistré.
   */
  createDocument(input: CreateDocument): AdministrativeDocument {
    const id = this.store.documents.nextId();
    const document: NewDocument = {
      title: input.title.trim(), category: input.category,
      ownerId: this.store.admin.id, createdAt: new Date().toISOString().slice(0, 10),
    };
    if (input.file) {
      const bytes = Buffer.from(input.file.base64, 'base64');
      document.attachment = { name: input.file.name, mime: input.file.mime, size: bytes.length };
      this.files.set(id, bytes);
    }
    return this.store.documents.save({ id, ...document });
  }

  /** Modifie les métadonnées sans permettre le changement de propriétaire. */
  updateDocument(id: ID, input: UpdateDocument): AdministrativeDocument | null {
    const document = this.store.documents.findById(id);
    if (!document) return null;
    if (input.title !== undefined) document.title = input.title.trim();
    if (input.category !== undefined) document.category = input.category;
    return this.store.documents.save(document);
  }

  removeDocument(id: ID): boolean {
    this.files.delete(id);
    return this.store.documents.remove(id);
  }

  getFile(id: ID): { attachment: DocumentAttachment; bytes: Buffer } | null {
    const document = this.store.documents.findById(id);
    const bytes = this.files.get(id);
    if (!document?.attachment || !bytes) return null;
    return { attachment: document.attachment, bytes };
  }

  createDeadline(input: CreateDeadline): Deadline {
    return this.store.deadlines.save({
      id: this.store.deadlines.nextId(), title: input.title.trim(), dueDate: input.dueDate,
      status: 'pending', userId: this.store.admin.id,
    });
  }

  updateDeadline(id: ID, input: UpdateDeadline): Deadline | null {
    const deadline = this.store.deadlines.findById(id);
    if (!deadline) return null;
    return this.store.deadlines.save({ ...deadline, ...input, title: input.title?.trim() ?? deadline.title });
  }

  /**
   * Prépare une liste d’organismes pour un changement déclaré par l’utilisateur.
   * @remarks Aucun message ou changement n'est transmis à un organisme réel.
   * @returns La démarche créée, ou null en cas de doublon actif.
   */
  createChange(input: CreateChange): ChangeRequest | null {
    const value = input.value.trim();
    const duplicate = this.store.changes.findAll().some(change =>
      change.type === input.type && change.value === value &&
      change.targets.some(target => target.status === 'pending' || target.status === 'in_progress'),
    );
    if (duplicate) return null;
    const organizations = this.store.organizations.findAll().filter(org => org.changeTypes.includes(input.type));
    const change: ChangeRequest = {
      id: this.store.changes.nextId(), type: input.type, title: changeTitles[input.type],
      value, createdAt: new Date().toISOString().slice(0, 10),
      targets: organizations.map(org => ({
        id: org.id, organizationId: org.id, organizationName: org.name, status: 'pending',
      })),
    };
    this.store.contact[input.type] = value;
    return this.store.changes.save(change);
  }

  updateTarget(changeId: ID, targetId: ID, input: UpdateTarget): ChangeRequest | null {
    const change = this.store.changes.findById(changeId);
    const target = change?.targets.find(item => item.id === targetId);
    if (!change || !target) return null;
    target.status = input.status;
    return this.store.changes.save(change);
  }
}
