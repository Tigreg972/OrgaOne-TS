import type { Administrator, AdministrativeDocument, Deadline, Organization, ChangeRequest, ContactInfo, Procedure } from '@orgaone/types';
import type { Repository } from './repository';

export interface DemoStore {
  admin: Administrator;
  contact: ContactInfo;
  documents: Repository<AdministrativeDocument>;
  deadlines: Repository<Deadline>;
  organizations: Repository<Organization>;
  changes: Repository<ChangeRequest>;
  procedures: Procedure[];
}
