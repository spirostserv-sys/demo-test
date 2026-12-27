import type { AssessmentState } from '../types'

/** A fictional mid-size company with a realistic mix of strengths and gaps. */
export const DEMO_STATE: AssessmentState = {
  profile: {
    companyName: 'Acme Logistics (Demo)',
    sector: 'logistics',
    size: 'medium',
  },
  answers: {
    'GOV-1': 'in-progress',
    'GOV-2': 'implemented',
    'GOV-3': 'implemented',
    'GOV-4': 'in-progress',
    'RSK-1': 'in-progress',
    'RSK-2': 'not-started',
    'RSK-3': 'not-started',
    'RSK-4': 'in-progress',
    'ACC-1': 'in-progress',
    'ACC-2': 'implemented',
    'ACC-3': 'implemented',
    'ACC-4': 'implemented',
    'INC-1': 'in-progress',
    'INC-2': 'not-started',
    'INC-3': 'implemented',
    'INC-4': 'in-progress',
    'SUP-1': 'not-started',
    'SUP-2': 'in-progress',
    'SUP-3': 'not-started',
    'SUP-4': 'not-started',
  },
  view: 'results',
  domainIndex: 0,
}
