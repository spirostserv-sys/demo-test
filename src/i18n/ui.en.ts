import type { SourceId } from '../data/sources'
import type { Theme } from '../data/controls'
import type { ScopeNote, ScopeReason, ScopeStatus } from '../lib/scope'
import type { Answer, Priority, QuestionId, RiskLevel, View } from '../types'

/** What the app adds for Greek companies. Other languages leave it out. */
export interface GreekFramework {
  law: string
  decision: string
  authorityTool: (items: string) => string
  duties: Partial<Record<QuestionId, string>>
}

const count = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`

/** Everything around the questionnaire: buttons, headings, results and exports. */
export const uiEn = {
  appName: 'NIS2 & ISO 27001 Readiness Checker',
  appShortName: 'Readiness Checker',
  pdfTitle: (company: string) => `${company} - NIS2 Readiness Report`,
  disclaimer:
    'Educational self-assessment tool; does not constitute legal advice, an audit, or proof of compliance with NIS2 / ISO 27001.',
  greek: null as GreekFramework | null,

  answers: {
    'not-started': 'Not Started',
    'in-progress': 'In Progress',
    implemented: 'Implemented',
    'not-applicable': 'Not Applicable',
  } as Record<Answer, string>,
  priorities: { high: 'High', medium: 'Medium', low: 'Low' } as Record<Priority, string>,
  levels: {
    critical: {
      label: 'Critical',
      badge: 'Critical risk',
      summary: 'Basic safeguards are missing. Start with the high-priority actions below.',
    },
    high: {
      label: 'High',
      badge: 'High risk',
      summary: 'Some foundations are in place, but important gaps leave the business exposed.',
    },
    moderate: {
      label: 'Moderate',
      badge: 'Moderate risk',
      summary: 'Most controls are under way. Close the remaining gaps, highest priority first.',
    },
    strong: {
      label: 'Strong',
      badge: 'Strong posture',
      summary: 'Controls are largely in place. Keep the evidence current and review it regularly.',
    },
  } as Record<RiskLevel, { label: string; badge: string; summary: string }>,
  notScored: 'Not applicable',

  header: {
    navigation: 'Steps',
    steps: {
      profile: 'Company',
      scope: 'Scope',
      assessment: 'Assessment',
      results: 'Results',
    } as Record<Exclude<View, 'soa'>, string>,
    demo: 'Load demo company',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
  },
  demoNotice: 'Sample data for a fictional company. Changes here are not saved.',
  exitDemo: 'Exit demo',
  loading: 'Preparing your report…',
  back: 'Back',

  profile: {
    title: 'How ready is your company for NIS2 and ISO 27001?',
    intro:
      'A self-assessment for small and mid-size companies. See where you stand, what is missing and what to fix first.',
    highlights: (questions: number, controls: number) => [
      'A quick check of whether NIS2 is likely to apply to you, and on what legal basis.',
      `${questions} questions in plain business language, each linked to its NIS2 article or ISO 27001 requirement.`,
      `A readiness score, a prioritised action plan and a Statement of Applicability for all ${controls} Annex A controls.`,
    ],
    demoHint: 'Just looking around? Open a finished report for a sample company.',
    form: 'Company profile',
    companyName: 'Company name',
    companyNameError: 'Enter a company name',
    sector: 'Industry sector',
    chooseSector: 'Choose a sector',
    sectorHint: 'Pick the one that fits your main activity.',
    size: 'Company size',
    submit: 'Continue to NIS2 scope',
  },
  annexGroups: {
    I: 'High criticality (NIS2 Annex I)',
    II: 'Other critical sectors (NIS2 Annex II)',
    none: 'Not listed in NIS2',
  },

  scope: {
    title: (company: string) => `Does NIS2 apply to ${company}?`,
    intro:
      'NIS2 looks at three things: what you do, how big you are, and whether a special rule applies to you. Answer what you know. The result updates as you go.',
    details: 'Details that can change the result',
    financials: 'Turnover and balance sheet',
    financialsHint:
      'Optional. A company with few people can still count as medium or large. Include partner and linked companies in your group.',
    special: 'Does any of these describe you?',
    specialHint:
      'For these, NIS2 can apply whatever the size of the company. Leave them empty if none fits.',
    heading: 'NIS2 applicability',
    caveat:
      'This is an indication, not a legal classification. Each country applies NIS2 through its own law, such as Law 5160/2024 in Greece, and may cover more organisations.',
    submit: 'Continue to assessment',
    status: {
      essential: 'Likely Essential Entity',
      important: 'Likely Important Entity',
      out: 'Likely Out of Scope',
    } as Record<ScopeStatus, string>,
    useIso: 'Use ISO 27001 voluntarily.',
    sector: 'Sector',
    sizeClass: 'Size class',
    raised: 'Raised by turnover and balance sheet',
    basis: 'Legal basis',
    directive: 'Directive (EU) 2022/2555',
    annex: (annex: string, point: number) => `Annex ${annex}, point ${point}`,
    notListed: 'Not listed in Annex I or II',
    reasons: {
      cer: () => 'Critical entities under Directive (EU) 2022/2557 are essential whatever their size.',
      qualified: () =>
        'Qualified trust service providers, top-level domain registries and DNS service providers are essential whatever their size.',
      telecomMedium: () => 'Public telecom providers are essential from medium size upwards.',
      telecomSmall: () => 'Public telecom providers are covered whatever their size.',
      notListed: () =>
        'This activity is not listed in Annex I or II, so NIS2 does not cover it directly.',
      largeAnnexI: () => 'Large companies in an Annex I sector are essential entities.',
      listed: (size, annex) =>
        `A ${size.toLowerCase()} company in an Annex ${annex} sector is normally an important entity.`,
      trust: () => 'Trust service providers are covered whatever their size.',
      unique: () => 'A listed company with a unique or critical role can be covered whatever its size.',
      belowThreshold: (size) =>
        `The sector is listed, but a ${size.toLowerCase()} company is normally below the size threshold.`,
    } as Record<ScopeReason, (size: string, annex: string) => string>,
    notes: {
      checkMedium:
        'With under 50 people you still count as medium if turnover and balance sheet total are both above €10 million.',
      checkLarge:
        'With under 250 people you still count as large, and therefore essential, if turnover is above €50 million and the balance sheet total above €43 million.',
      authorityDecides:
        'The national authority identifies these companies and may classify them as essential (Art. 3(1)(e)).',
      dora: 'For financial entities, the DORA rules on ICT risk and incident reporting apply instead of those in NIS2 (Art. 4).',
      voluntary:
        'You can still use this assessment and ISO 27001 voluntarily. Customers that are in scope have to manage supplier risk and may ask you for the same controls.',
    } as Record<ScopeNote, string>,
  },

  assessment: {
    progress: 'Progress',
    answered: (done: number, total: number) => `${done} of ${total} answered`,
    domains: 'Assessment domains',
    domain: (index: number, total: number) => `Domain ${index} of ${total}`,
    next: (domain: string) => `Next: ${domain}`,
    viewResults: 'View results',
    nextUnanswered: (left: number) => `Go to next unanswered (${left} left)`,
    why: (title: string) => `Why it matters: ${title}`,
    moreDetail: (points: string[]) =>
      `More detail: ${points.length === 1 ? 'point' : 'points'} ${points.join(', ')} in the annex to Regulation (EU) 2024/2690.`,
    justification: 'Why does this not apply?',
    required: '(required)',
    justificationMissing: (length: number) =>
      `Counts as unanswered until you give a reason of at least ${length} characters.`,
    clause:
      'ISO 27001 does not allow Clauses 4 to 10 to be excluded if you claim conformity with the standard.',
    details: 'Evidence, owner and due date (optional)',
    evidence: 'Evidence or notes',
    owner: 'Owner',
    dueDate: 'Target due date',
  },

  report: {
    kicker: 'NIS2 & ISO 27001 readiness report',
    subtitle: (sector: string, size: string, staff: string, date: string) =>
      `${sector}, ${size.toLowerCase()} company (${staff.toLowerCase()}). Assessed on ${date}.`,
    print: 'Print / Save as PDF',
    planCsv: 'Action plan (CSV)',
    soaCsv: 'Export SoA (CSV)',
    edit: 'Edit answers',
    csvFor: 'CSV opens in',
    csvEurope: 'Excel, Greek and most EU settings',
    csvEnglish: 'Excel, UK or US settings',
    stale: (date: string) =>
      `The legal content was last checked on ${date}. Laws and standards may have changed since then, so compare it with the sources before you rely on it.`,

    overall: 'Overall readiness',
    scoreCaption: 'readiness score',
    scoreLabel: (percent: number | null) =>
      percent === null ? 'No score: nothing applicable' : `Readiness score: ${percent}%`,
    none: 'N/A',
    riskLevel: 'Risk level',
    capped:
      'The score alone would rate Strong, but at least one high-priority control has not been started.',
    nothingApplies: 'Every question is marked Not Applicable, so there is nothing to score.',
    byDomain: 'Score by domain',
    chartCaption: 'Readiness score by domain',
    chartColumns: { domain: 'Domain', score: 'Score', level: 'Level' },
    levelsByScore: 'Risk levels by score',

    plan: 'Prioritised action plan',
    planSummary: (total: number, high: number, medium: number, low: number) =>
      `${count(total, 'open gap', 'open gaps')}: ${high} high, ${medium} medium and ${low} low priority.`,
    noGaps:
      'No open gaps. Every applicable control is implemented. Keep your evidence up to date and repeat the assessment after major changes.',
    planColumns: { priority: 'Priority', gap: 'Gap', status: 'Status', action: 'What to do' },
    due: (date: string) => `Due ${date}`,
    notes: 'Notes:',

    soa: 'Statement of Applicability',
    soaSummary: (decided: number, total: number) =>
      `${decided} of ${total} Annex A controls decided. The questionnaire has filled in what it covers, and the rest needs your decision.`,
    soaDone: (total: number) => `All ${total} Annex A controls have a decision and, where needed, a reason.`,
    openSoa: 'Open the SoA',

    progress: 'Progress over time',
    progressHint: 'One entry for each day on which the result changed.',
    progressColumns: {
      date: 'Date',
      score: 'Readiness score',
      change: 'Change',
      gaps: 'Open gaps',
      high: 'High priority',
    },
    points: (difference: number) => count(difference, 'point', 'points'),

    excluded: 'Marked as not applicable',
    excludedHint: 'Left out of the score, for the reasons given here.',

    method: 'How this is calculated',
    methodText: (points: number, maximum: number, applicable: number) =>
      `Implemented earns 2 points, In Progress 1 and Not Started 0. This report counts ${points} of ${maximum} points across ${count(applicable, 'applicable question', 'applicable questions')}. Priority combines how critical a control is with how far you have got. A Strong rating also requires that no high-priority gap is open. Not Applicable answers need a written reason and are left out.`,
    sources: 'Sources',
    sourcesChecked: (date: string) => 
      `Content last compared with these sources on ${date}, with the help of AI. No lawyer or auditor has reviewed it.`,
  },
  sources: {
    nis2: 'NIS2, Directive (EU) 2022/2555',
    sme: 'EU SME definition, Recommendation 2003/361/EC',
    iso: 'ISO/IEC 27001:2022. Only reference numbers are used, not its text.',
    enisa:
      'ENISA, NIS2 Technical Implementation Guidance and mapping table v1.2 (21 August 2025), CC BY 4.0, adapted',
    law: 'Greek Law 5160/2024, Government Gazette A 195/27.11.2024',
    decision: 'Greek Ministerial Decision 1689/2025, Government Gazette B 2186/06.05.2025',
    authority: 'Self-assessment tool of the Greek National Cybersecurity Authority, version 6',
  } as Record<SourceId, string>,

  soa: {
    back: 'Back to results',
    title: 'Statement of Applicability',
    intro: (total: number) =>
      `ISO 27001 asks for a decision on each of the ${total} controls in Annex A: does it apply, why, and is it in place? Controls that your answers cover are filled in already.`,
    names:
      'Control names are short descriptions. Read the full text in the standard before you decide.',
    decided: (done: number, total: number) => `${done} of ${total} decided`,
    filter: 'Show',
    filters: { all: 'All', open: 'To decide', excluded: 'Excluded' },
    empty: { all: '', open: 'Every control has a decision.', excluded: 'No control is excluded.' },
    themes: {
      organisational: 'Organisational controls',
      people: 'People controls',
      physical: 'Physical controls',
      technological: 'Technological controls',
    } as Record<Theme, string>,
    status: (id: string) => `Status of ${id}`,
    toDecide: 'To decide',
    fromAnswers: (status: string) => `${status} (your answers)`,
    reason: (id: string) => `Reason for ${id}`,
    reasonHint: 'Reason (optional)',
    reasonRequired: 'Reason (required)',
    reasonMissing: (length: number) => `Give a reason of at least ${length} characters.`,
    nis2Warning: 'NIS2 covers this topic. If it applies to you, leaving this out needs a strong reason.',
    nis2Reason: (articles: string) => `Supports NIS2 ${articles}`,
  },

  footer: {
    privacy: 'Your answers stay in this browser. Nothing is sent to a server.',
    backup: 'Save a backup',
    restore: 'Restore a backup',
    clear: 'Clear my data',
    clearQuestion: 'Delete your profile and all answers?',
    clearConfirm: 'Delete',
    cancel: 'Cancel',
    restoreQuestion: (company: string) =>
      `Replace everything here with the backup of ${company}?`,
    restoreConfirm: 'Replace',
    restoreFailed: 'This file is not a backup of this app. Nothing was changed.',
    restored: 'Backup restored.',
    source: 'Source code',
  },

  csv: {
    score: 'Readiness score',
    exported: (date: string) => `Exported ${date}`,
    priority: 'Priority',
    controlId: 'Control ID',
    gap: 'Control gap',
    control: 'Control',
    domain: 'Domain',
    theme: 'Theme',
    status: 'Status',
    nis2: 'NIS2 reference',
    iso: 'ISO 27001:2022 reference',
    steps: 'Remediation steps',
    evidence: 'Evidence / notes',
    owner: 'Owner',
    dueDate: 'Target due date',
    applicable: 'Applicable',
    yes: 'Yes',
    no: 'No',
    justification: 'Justification',
    questions: 'Related questions',
    draft: (decided: number, total: number) =>
      `Draft Statement of Applicability: ${decided} of ${total} Annex A controls decided. Control names are short descriptions, not the text of the standard.`,
  },
}

export type Ui = typeof uiEn
