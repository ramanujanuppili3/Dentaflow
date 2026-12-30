export type NavRoute = 'dashboard' | 'checklists' | 'incidents' | 'actions' | 'reports';

export type ChecklistCategoryId = 'sterilisation' | 'radiation' | 'emergency';

export type ItemStatus = 'passed' | 'pending' | 'flagged';

export type ShiftType = 'Morning Shift' | 'Afternoon Shift';

export type IncidentSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export type IncidentStatus = 'Open' | 'Investigating' | 'Resolved';

export type ActionStatus = 'Open' | 'In Progress' | 'Completed';

export type ActionPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Clinic {
  id: string;
  name: string;
  code: string;
  city: string;
  chairs: number;
  autoclaves: string[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  email: string;
  initials: string;
  defaultClinicId: string;
}

export interface ChecklistItem {
  id: string;
  code: string;
  title: string;
  detail: string;
  status: ItemStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  notes?: string;
  linkedIncidentId?: string;
}

export interface ChecklistTemplate {
  id: ChecklistCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  frequency: string;
  items: ChecklistItem[];
}

export interface AuditSignoff {
  id: string;
  clinicId: string;
  shift: ShiftType;
  dateLabel: string;
  categoryId: ChecklistCategoryId;
  categoryLabel: string;
  signedBy: string;
  signedRole: string;
  signedAt: string;
  passedCount: number;
  flaggedCount: number;
  totalCount: number;
  notes?: string;
}

export interface Incident {
  id: string;
  code: string;
  clinicId: string;
  title: string;
  category: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  reportedBy: string;
  reportedAt: string;
  description: string;
  equipmentRef?: string;
  sourceChecklistCode?: string;
}

export interface CorrectiveAction {
  id: string;
  code: string;
  clinicId: string;
  title: string;
  description: string;
  owner: string;
  dueDate: string;
  priority: ActionPriority;
  status: ActionStatus;
  sourceRef?: string;
  updatedAt: string;
}

export interface DentaflowState {
  clinics: Clinic[];
  staff: StaffMember[];
  activeClinicId: string;
  activeShift: ShiftType;
  activeUserId: string;
  isSignedOut: boolean;
  darkMode: boolean;
  checklistsByClinicShift: Record<string, ChecklistTemplate[]>;
  signoffs: AuditSignoff[];
  incidents: Incident[];
  actions: CorrectiveAction[];
}
