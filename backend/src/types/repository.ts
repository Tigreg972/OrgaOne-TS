import type { ID } from '@orgaone/types';

/** Contrat commun pour les données possédant un identifiant. */
export interface Repository<T extends { id: ID }> {
  nextId(): ID;
  findAll(): T[];
  findById(id: ID): T | null;
  save(item: T): T;
  remove(id: ID): boolean;
}
