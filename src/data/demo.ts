import type { AssessmentState, ControlEntries, Language, Note } from '../types'

const dayFromNow = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)

const note = (details: Partial<Note>): Note => ({
  justification: '',
  evidence: '',
  owner: '',
  dueDate: '',
  ...details,
})

const TEXTS = {
  en: {
    company: 'Acme Courier (Demo)',
    ceo: 'CEO',
    it: 'IT Manager',
    operations: 'Head of Operations',
    facilities: 'Facilities',
    policy: 'Information security policy v2.1, approved by the board',
    mfa: 'MFA is on for email and VPN. The parcel tracking admin panel is still open.',
    building: 'Badge log and yearly fire inspection report',
    restore: 'Restore test completed in 3 h 40 min',
    noDevelopment: 'No in-house or commissioned software. All systems are bought as a service.',
    privacy: 'Customer addresses and signatures are personal data (GDPR).',
  },
  el: {
    company: 'Acme Courier (Παράδειγμα)',
    ceo: 'Διευθύνουσα Σύμβουλος',
    it: 'Υπεύθυνος πληροφορικής',
    operations: 'Διευθύντρια Λειτουργιών',
    facilities: 'Υπεύθυνη εγκαταστάσεων',
    policy: 'Πολιτική ασφάλειας πληροφοριών v2.1, εγκεκριμένη από το ΔΣ',
    mfa: 'Το MFA ισχύει για email και VPN. Μένει το διαχειριστικό παρακολούθησης δεμάτων.',
    building: 'Αρχείο καρτών εισόδου και ετήσια έκθεση πυρασφάλειας',
    restore: 'Η δοκιμή επαναφοράς ολοκληρώθηκε σε 3 ώρες και 40 λεπτά',
    noDevelopment: 'Δεν αναπτύσσουμε ούτε παραγγέλνουμε λογισμικό. Όλα τα συστήματα είναι υπηρεσίες τρίτων.',
    privacy: 'Οι διευθύνσεις και οι υπογραφές πελατών είναι προσωπικά δεδομένα (GDPR).',
  },
} satisfies Record<Language, Record<string, string>>

/**
 * A fictional courier company with a realistic mix of strengths and gaps. Couriers are listed in
 * NIS2 Annex II, unlike general logistics, so the demo also shows a clear "in scope" result.
 */
export function demoState(lang: Language): AssessmentState {
  const text = TEXTS[lang]
  const developmentControls: ControlEntries = Object.fromEntries(
    ['A.8.4', 'A.8.25', 'A.8.26', 'A.8.27', 'A.8.28', 'A.8.29', 'A.8.30', 'A.8.31', 'A.8.33'].map(
      (id) => [id, { status: 'not-applicable', reason: text.noDevelopment }],
    ),
  )

  return {
    profile: {
      companyName: text.company,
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
      'GOV-2': note({ evidence: text.policy, owner: text.ceo }),
      'RSK-2': note({ owner: text.operations, dueDate: dayFromNow(45) }),
      'SUP-3': note({ owner: text.it, dueDate: dayFromNow(21) }),
      'ACC-1': note({ evidence: text.mfa, owner: text.it, dueDate: dayFromNow(30) }),
      'ACC-5': note({ evidence: text.building, owner: text.facilities }),
      'INC-3': note({ evidence: text.restore, owner: text.it }),
    },
    controls: {
      ...developmentControls,
      'A.5.34': { status: 'in-progress', reason: text.privacy },
      'A.6.6': { status: 'implemented', reason: '' },
      'A.6.7': { status: 'implemented', reason: '' },
      'A.7.7': { status: 'not-started', reason: '' },
      'A.8.7': { status: 'implemented', reason: '' },
    },
    history: [
      { date: dayFromNow(-120), percent: 29, gaps: 23, highGaps: 5 },
      { date: dayFromNow(-54), percent: 38, gaps: 20, highGaps: 3 },
    ],
    view: 'results',
    domainIndex: 0,
  }
}
