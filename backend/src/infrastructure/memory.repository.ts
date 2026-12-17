import type { ID } from '@orgaone/types';
import type { Repository } from '../types/repository';

/** Stockage générique en mémoire : aucune dépendance au framework. */
export class MemoryRepository<T extends { id: ID }> implements Repository<T> {
  private sequence: ID;

  constructor(private items: T[] = []) {
    this.sequence = Math.max(0, ...items.map(item => item.id));
  }

  nextId(): ID {
    return ++this.sequence;
  }

  findAll(): T[] {
    return [...this.items];
  }

  findById(id: ID): T | null {
    return this.items.find(item => item.id === id) ?? null;
  }

  /** Ajoute ou remplace un élément. */
  save(item: T): T {
    this.sequence = Math.max(this.sequence, item.id);
    const index = this.items.findIndex(existing => existing.id === item.id);
    if (index === -1) this.items.push(item);
    else this.items[index] = item;
    return item;
  }

  remove(id: ID): boolean {
    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }
}
