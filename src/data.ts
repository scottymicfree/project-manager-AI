import { CrewMember, Project, Claim } from './types';

export const initialCrew: CrewMember[] = [
  { id: '1', name: 'Marcus Vance', role: 'Foreman', status: 'clocked_in', lastLogTime: '07:15 AM', efficiencyScore: 94, specialty: 'Structural' },
  { id: '2', name: 'Sarah Jenkins', role: 'Electrician', status: 'clocked_in', lastLogTime: '07:30 AM', efficiencyScore: 98, specialty: 'Electrical' },
  { id: '3', name: 'David Cho', role: 'Carpenter', status: 'clocked_out', lastLogTime: 'Yesterday, 5:00 PM', efficiencyScore: 87, specialty: 'Framing' },
  { id: '4', name: 'James Oconnell', role: 'Plumber', status: 'clocked_out', lastLogTime: 'Yesterday, 4:30 PM', efficiencyScore: 91, specialty: 'Piping' },
];

export const initialClaims: Claim[] = [
  { id: 'C-8931', policyNumber: 'POL-09123-X', status: 'validating', estimatedCost: 45200.00, xactimateAligned: true, dateFiled: '2026-05-18' },
  { id: 'C-8944', policyNumber: 'POL-11920-A', status: 'approved', estimatedCost: 12500.00, xactimateAligned: true, dateFiled: '2026-05-10' },
  { id: 'C-8951', policyNumber: 'POL-22341-Z', status: 'draft', estimatedCost: 8900.00, xactimateAligned: false, dateFiled: '2026-05-19' },
];

export const initialProjects: Project[] = [
  {
    id: 'P-101',
    name: 'Deck Rebuild 2026 - Smith Res',
    type: 'Reconstruction',
    status: 'active',
    budget: 25000,
    spent: 8400,
    claimId: 'C-8944',
    tasks: [
      { id: 'T1', name: 'Tear down old structure', status: 'completed', dueDate: '2026-05-15', type: 'Demolition', assignedCrewId: '3' },
      { id: 'T2', name: 'Pour footing', status: 'in_progress', dueDate: '2026-05-21', type: 'Foundation', assignedCrewId: '1' },
      { id: 'T3', name: 'Frame structure', status: 'pending', dueDate: '2026-05-25', type: 'Framing', assignedCrewId: '3' },
    ]
  },
  {
    id: 'P-102',
    name: 'Commercial Fire Damage - Block B',
    type: 'Restoration',
    status: 'planning',
    budget: 125000,
    spent: 0,
    claimId: 'C-8931',
    tasks: [
      { id: 'T4', name: 'Site Safety Inspection', status: 'pending', dueDate: '2026-05-22', type: 'Inspection' },
      { id: 'T5', name: 'Debris Removal', status: 'pending', dueDate: '2026-05-28', type: 'Demolition' },
    ]
  },
  {
    id: 'P-103',
    name: 'Roof Replacement - Johnson Res',
    type: 'Roofing',
    status: 'planning',
    budget: 18500,
    spent: 0,
    claimId: 'C-8951',
    eagleViewData: {
      reportId: 'EV-8849201',
      totalRoofArea: 2450,
      predominantPitch: '6/12',
      suggestedWasteFactor: 15
    },
    tasks: [
      { id: 'T6', name: 'Tear off existing shingles', status: 'pending', dueDate: '2026-06-01', type: 'Demolition' },
      { id: 'T7', name: 'Install underlayment and shingles', status: 'pending', dueDate: '2026-06-03', type: 'Roofing' }
    ]
  }
];
