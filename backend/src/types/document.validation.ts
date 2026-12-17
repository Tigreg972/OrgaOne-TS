import type { CreateDocument, DocumentCategory, UpdateDocument, FileInput, FileMime, CreateDeadline, UpdateDeadline, Status, CreateChange, UpdateTarget, TargetStatus } from '@orgaone/types';

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTitle(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length >= 2 && value.trim().length <= 120;
}

function isCategory(value: unknown): value is DocumentCategory {
  return value === 'identity' || value === 'health' || value === 'housing'
    || value === 'finance' || value === 'other';
}

function isMime(value: unknown): value is FileMime {
  return value === 'application/pdf' || value === 'image/png' || value === 'image/jpeg';
}

/** Contrôle un fichier de test : format, taille et signature. */
function isFile(value: unknown): value is FileInput {
  if (!isObject(value) || typeof value.name !== 'string' || value.name.length === 0 || value.name.length > 150
    || !isMime(value.mime) || typeof value.base64 !== 'string'
    || value.base64.length > 5_592_408 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value.base64)) return false;
  const bytes = Buffer.from(value.base64, 'base64');
  if (bytes.length > 4 * 1024 * 1024 || bytes.toString('base64') !== value.base64) return false;
  if (value.mime === 'application/pdf') return bytes.subarray(0, 5).toString() === '%PDF-';
  if (value.mime === 'image/png') return bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  return bytes.subarray(0, 3).toString('hex') === 'ffd8ff';
}

export function isCreateDocument(value: unknown): value is CreateDocument {
  return isObject(value) && isTitle(value.title) && isCategory(value.category)
    && (value.file === undefined || isFile(value.file))
    && Object.keys(value).every(key => ['title', 'category', 'file'].includes(key));
}

export function isUpdateDocument(value: unknown): value is UpdateDocument {
  if (!isObject(value) || Object.keys(value).length === 0) return false;
  return Object.keys(value).every(key => {
    if (key === 'title') return isTitle(value.title);
    if (key === 'category') return isCategory(value.category);
    return false;
  });
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

function isStatus(value: unknown): value is Status {
  return value === 'pending' || value === 'in_progress' || value === 'completed';
}

export function isCreateDeadline(value: unknown): value is CreateDeadline {
  return isObject(value) && isTitle(value.title) && isDate(value.dueDate)
    && Object.keys(value).every(key => key === 'title' || key === 'dueDate');
}

export function isUpdateDeadline(value: unknown): value is UpdateDeadline {
  if (!isObject(value) || Object.keys(value).length === 0) return false;
  return Object.keys(value).every(key => {
    if (key === 'title') return isTitle(value.title);
    if (key === 'dueDate') return isDate(value.dueDate);
    if (key === 'status') return isStatus(value.status);
    return false;
  });
}

export function isCreateChange(value: unknown): value is CreateChange {
  if (!isObject(value) || typeof value.value !== 'string' || value.value.trim().length < 3 || value.value.length > 250
    || !Object.keys(value).every(key => key === 'type' || key === 'value')) return false;
  if (value.type === 'address') return value.value.trim().length >= 10;
  if (value.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.value.trim());
  if (value.type === 'phone') return /^\+?[0-9 ()-]{8,20}$/.test(value.value.trim()) && value.value.replace(/\D/g,'').length >= 8;
  return false;
}

function isTargetStatus(value: unknown): value is TargetStatus {
  return isStatus(value) || value === 'skipped';
}

export function isUpdateTarget(value: unknown): value is UpdateTarget {
  return isObject(value) && isTargetStatus(value.status) && Object.keys(value).length === 1;
}
