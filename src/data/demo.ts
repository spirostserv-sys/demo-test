import type { AssessmentState, Note } from '../types'

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)

const note = (details: Partial<Note>): Note => ({
  justification: '',
  evidence: '',
  owner: '',
  dueDate: '',
  ...details,
})

/**
 * A fictional courier company with a realistic mix of strengths and gaps. Couriers are listed in
 * NIS2 Annex II, unlike general logistics, so the demo also shows a clear "in scope" result.
 */
export const DEMO_STATE: AssessmentState = {
  profile: {
    companyName: 'Acme Courier (Demo)',
    sector: 'courier',
    size: 'medium',
    financials: 'medium',
    special: [],
  },
  answers: {
    'GOV-1': 'in-progress',
    'GOV-2': 'implemented',
    'GOV-3': 'implemented',
    'GOV-4': 'in-progress',
    'GOV-5': 'in-progress',
    'RSK-1': 'in-progress',
    'RSK-2': 'not-started',
    'RSK-3': 'not-started',
    'RSK-4': 'in-progress',
    'RSK-5': 'not-started',
    'ACC-1': 'in-progress',
    'ACC-2': 'implemented',
    'ACC-3': 'implemented',
    'ACC-4': 'implemented',
    'ACC-5': 'implemented',
    'INC-1': 'in-progress',
    'INC-2': 'not-started',
    'INC-3': 'implemented',
    'INC-4': 'in-progress',
    'SUP-1': 'not-started',
    'SUP-2': 'in-progress',
    'SUP-3': 'not-started',
    'SUP-4': 'not-started',
    'SUP-5': 'not-started',
  },
  notes: {
    'GOV-2': note({ evidence: 'Information security policy v2.1, approved by the board', owner: 'CEO' }),
    'RSK-2': note({ owner: 'Head of Operations', dueDate: inDays(45) }),
    'SUP-3': note({ owner: 'IT Manager', dueDate: inDays(21) }),
    'ACC-1': note({
      evidence: 'MFA is on for email and VPN. The parcel tracking admin panel is still open.',
      owner: 'IT Manager',
      dueDate: inDays(30),
    }),
    'ACC-5': note({ evidence: 'Badge log and yearly fire inspection report', owner: 'Facilities' }),
    'INC-3': note({ evidence: 'Restore test completed in 3 h 40 min', owner: 'IT Manager' }),
  },
  view: 'results',
  domainIndex: 0,
}
