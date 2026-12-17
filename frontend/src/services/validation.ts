import type { AdministrativeDocument, DashboardData, Deadline, Organization, Procedure, User, DocumentCategory, Status, ChangeRequest, ChangeTarget, ContactInfo, ChangeType, TargetStatus, DocumentAttachment, FileMime } from '@orgaone/types';

// Le JSON est inconnu tant que sa structure n'a pas été vérifiée.
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isID(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}
function isText(value: unknown): value is string { return typeof value === 'string'; }
function isDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}
export function isCategory(value: unknown): value is DocumentCategory {
  return value === 'identity' || value === 'health' || value === 'housing' || value === 'finance' || value === 'other';
}
function isStatus(value: unknown): value is Status {
  return value === 'pending' || value === 'in_progress' || value === 'completed';
}
export function isUser(value: unknown): value is User {
  return isObject(value) && isID(value.id) && isText(value.firstName) && isText(value.lastName) && isText(value.email)
    && (value.role === 'admin' || value.role === 'user')
    && (value.accountType === 'personal' || value.accountType === 'family' || value.accountType === 'professional' || value.accountType === 'business')
    && typeof value.isActive === 'boolean';
}
export function isDocument(value: unknown): value is AdministrativeDocument {
  return isObject(value) && isID(value.id) && isText(value.title) && isCategory(value.category) && isID(value.ownerId) && isDate(value.createdAt) && (value.attachment === undefined || isAttachment(value.attachment));
}
export function isDeadline(value: unknown): value is Deadline {
  return isObject(value) && isID(value.id) && isText(value.title) && isDate(value.dueDate) && isStatus(value.status) && isID(value.userId);
}
function isOrganization(value: unknown): value is Organization {
  return isObject(value) && isID(value.id) && isText(value.name) && isText(value.email) && Array.isArray(value.changeTypes) && value.changeTypes.every(isChangeType);
}
function isProcedure(value: unknown): value is Procedure {
  return isObject(value) && isID(value.id) && isText(value.title) && isID(value.organizationId) && isID(value.userId) && isStatus(value.status);
}
export function isDashboard(value: unknown): value is DashboardData {
  return isObject(value) && isText(value.appName) && isID(value.version) && typeof value.isActive === 'boolean' && isUser(value.user)
    && Array.isArray(value.documents) && value.documents.every(isDocument) && Array.isArray(value.deadlines) && value.deadlines.every(isDeadline)
    && Array.isArray(value.organizations) && value.organizations.every(isOrganization) && Array.isArray(value.procedures) && value.procedures.every(isProcedure)
    && isContact(value.contact) && Array.isArray(value.changes) && value.changes.every(isChange);
}

export function isMime(value: unknown): value is FileMime {
  return value === 'application/pdf' || value === 'image/png' || value === 'image/jpeg';
}
function isAttachment(value: unknown): value is DocumentAttachment {
  return isObject(value) && isText(value.name) && isMime(value.mime) && isID(value.size);
}
function isContact(value: unknown): value is ContactInfo {
  return isObject(value) && isText(value.address) && isText(value.email) && isText(value.phone);
}
export function isChangeType(value: unknown): value is ChangeType {
  return value === 'address' || value === 'email' || value === 'phone';
}
export function isTargetStatus(value: unknown): value is TargetStatus {
  return isStatus(value) || value === 'skipped';
}
function isTarget(value: unknown): value is ChangeTarget {
  return isObject(value) && isID(value.id) && isID(value.organizationId)
    && isText(value.organizationName) && isTargetStatus(value.status);
}
export function isChange(value: unknown): value is ChangeRequest {
  return isObject(value) && isID(value.id) && isChangeType(value.type)
    && isText(value.title) && isText(value.value) && isDate(value.createdAt)
    && Array.isArray(value.targets) && value.targets.every(isTarget);
}
