export type ViewState = 'dashboard' | 'projects' | 'map' | 'photos' | 'claims' | 'crew' | 'calendar' | 'chat' | 'settings';

export interface CrewLog {
  projectId: string;
  clockIn: string;
  clockOut?: string;
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  status: 'clocked_in' | 'clocked_out';
  activeProjectId?: string;
  lastLogTime: string | null;
  efficiencyScore: number;
  specialty: string;
  logs?: CrewLog[];
}

export interface Task {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  dueDate: string;
  assignedCrewId?: string;
  type: string;
}

export interface Claim {
  id: string;
  policyNumber: string;
  status: 'draft' | 'validating' | 'approved' | 'rejected';
  estimatedCost: number;
  xactimateAligned: boolean;
  dateFiled: string;
}

export interface EagleViewData {
  reportId: string;
  totalRoofArea: number; // sq ft
  predominantPitch: string;
  suggestedWasteFactor: number; // percentage
}

export interface Project {
  id: string;
  name: string;
  type: string;
  status: 'planning' | 'active' | 'completed';
  tasks: Task[];
  budget: number;
  spent: number;
  claimId?: string;
  eagleViewData?: EagleViewData;
}
