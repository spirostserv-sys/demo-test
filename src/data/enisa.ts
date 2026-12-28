import type { Question, QuestionId } from '../types'

/**
 * How the requirements of Implementing Regulation (EU) 2024/2690 relate to ISO/IEC 27001:2022 and to
 * the Greek Ministerial Decision 1689/2025.
 *
 * Source: ENISA, Technical Implementation Guidance, mapping table version 1.2 (21 August 2025),
 * https://www.enisa.europa.eu/publications/nis2-technical-implementation-guidance, CC BY 4.0.
 * Changes: three of its columns, with one spelling for all references. The table lists "5.28" under
 * point 10.4, which is not a clause of ISO 27001, so it is read here as control A.5.28.
 *
 * The Regulation binds certain digital providers only. For everyone else it is the most detailed
 * official reading of NIS2 Art. 21(2). ENISA calls the table advisory and not a proof of equivalence.
 */
export interface EnisaPoint {
  title: string
  iso: string[]
  /** Articles of Ministerial Decision 1689/2025. */
  greek: number[]
}

// prettier-ignore
export const ENISA_POINTS: Record<string, EnisaPoint> = {
  '1.1': { title: 'Policy on the security of network and information systems', iso: ['Clause 5.2', 'A.5.1', 'A.5.36', 'A.5.4', 'Clause 9.3'], greek: [6] },
  '1.2': { title: 'Roles, responsibilities and authorities', iso: ['Clause 5.3', 'A.5.2', 'A.5.3', 'A.5.4'], greek: [7] },
  '2.1': { title: 'Risk management framework', iso: ['Clause 6.1', 'Clause 6.1.2', 'Clause 6.1.3', 'Clause 6.2', 'Clause 8.2', 'Clause 8.3', 'A.5.7', 'A.5.19', 'A.5.20', 'A.5.21'], greek: [5] },
  '2.2': { title: 'Compliance monitoring', iso: ['Clause 9.2', 'A.5.31', 'A.5.35', 'A.5.36'], greek: [9] },
  '2.3': { title: 'Independent review of information and network security', iso: ['Clause 9.2', 'Clause 10.1', 'A.5.35', 'A.8.34'], greek: [8] },
  '3.1': { title: 'Incident handling policy', iso: ['A.5.24'], greek: [24] },
  '3.2': { title: 'Monitoring and logging', iso: ['A.5.28', 'A.8.15', 'A.8.16', 'A.8.17'], greek: [24] },
  '3.3': { title: 'Event reporting', iso: ['A.6.8'], greek: [21] },
  '3.4': { title: 'Event assessment and classification', iso: ['A.5.25'], greek: [24] },
  '3.5': { title: 'Incident response', iso: ['A.5.26'], greek: [24] },
  '3.6': { title: 'Post-incident reviews', iso: ['A.5.27'], greek: [24] },
  '4.1': { title: 'Business continuity and disaster recovery plan', iso: ['A.5.29', 'A.5.30'], greek: [25] },
  '4.2': { title: 'Backup management', iso: ['A.8.13', 'A.8.14'], greek: [25] },
  '4.3': { title: 'Crisis management', iso: ['A.5.26', 'A.5.29', 'A.5.30'], greek: [25] },
  '5.1': { title: 'Supply chain security policy', iso: ['A.5.19', 'A.5.20', 'A.5.21', 'A.8.30'], greek: [12] },
  '5.2': { title: 'Directory of suppliers and service providers', iso: ['A.5.22'], greek: [12] },
  '6.1': { title: 'Security in acquisition of ICT services, ICT systems or ICT products', iso: ['A.5.21', 'A.5.23'], greek: [12] },
  '6.2': { title: 'Secure development life cycle', iso: ['A.8.25', 'A.8.31'], greek: [15] },
  '6.3': { title: 'Configuration management', iso: ['A.8.9'], greek: [14, 19] },
  '6.4': { title: 'Change management, repairs and maintenance', iso: ['Clause 6.3', 'Clause 8.1', 'A.7.13', 'A.8.32'], greek: [16] },
  '6.5': { title: 'Security testing', iso: ['A.8.29', 'A.8.33', 'A.8.34'], greek: [8, 18] },
  '6.6': { title: 'Security patch management', iso: ['A.8.31', 'A.8.32'], greek: [17] },
  '6.7': { title: 'Network security', iso: ['A.8.16', 'A.8.20'], greek: [19] },
  '6.8': { title: 'Network segmentation', iso: ['A.8.22'], greek: [19] },
  '6.9': { title: 'Protection against malicious and unauthorised software', iso: ['A.5.32', 'A.8.7'], greek: [20] },
  '6.10': { title: 'Vulnerability handling and disclosure', iso: ['A.8.8'], greek: [5, 17] },
  '7.1': { title: 'Policies and procedures to assess the effectiveness of cybersecurity risk-management measures', iso: ['Clause 6.2', 'Clause 9.1', 'Clause 9.3'], greek: [18] },
  '8.1': { title: 'Awareness raising and basic cyber hygiene practices', iso: ['Clause 7.3', 'A.6.3', 'A.8.7'], greek: [4, 21] },
  '8.2': { title: 'Security training', iso: ['Clause 7.2', 'A.6.3'], greek: [21] },
  '9.1': { title: 'Cryptography', iso: ['A.5.31', 'A.8.24'], greek: [22] },
  '10.1': { title: 'Human resources security', iso: ['Clause 7.1', 'Clause 7.2', 'A.6.2', 'A.6.3'], greek: [4, 7] },
  '10.2': { title: 'Verification of Background', iso: ['A.6.1'], greek: [10] },
  '10.3': { title: 'Termination or change of employment procedures', iso: ['A.6.5'], greek: [10] },
  '10.4': { title: 'Disciplinary process', iso: ['A.5.28', 'A.6.4'], greek: [10] },
  '11.1': { title: 'Access control policy', iso: ['A.5.15', 'A.7.2', 'A.8.3', 'A.8.21'], greek: [13] },
  '11.2': { title: 'Management of access rights', iso: ['A.5.3', 'A.5.18'], greek: [13] },
  '11.3': { title: 'Privileged accounts and system administration accounts', iso: ['A.8.2', 'A.8.18'], greek: [13] },
  '11.4': { title: 'Administration systems', iso: ['A.8.2', 'A.8.18'], greek: [13] },
  '11.5': { title: 'Identification', iso: ['A.5.16'], greek: [] },
  '11.6': { title: 'Authentication', iso: ['A.5.17'], greek: [13] },
  '11.7': { title: 'Multi-factor authentication', iso: ['A.8.5'], greek: [13] },
  '12.1': { title: 'Asset classification', iso: ['A.5.9', 'A.5.12', 'A.5.13'], greek: [11] },
  '12.2': { title: 'Handling of assets', iso: ['A.5.9', 'A.5.10', 'A.5.14', 'A.7.10'], greek: [11] },
  '12.3': { title: 'Removable media policy', iso: ['A.7.7', 'A.7.10'], greek: [11] },
  '12.4': { title: 'Asset inventory', iso: ['A.5.9'], greek: [11] },
  '12.5': { title: 'Deposit, return or deletion of assets upon termination of employment', iso: ['A.5.11', 'A.5.18', 'A.8.24'], greek: [11] },
  '13.1': { title: 'Supporting utilities', iso: ['A.7.11'], greek: [23] },
  '13.2': { title: 'Protection against physical and environmental threats', iso: ['A.7.3', 'A.7.5'], greek: [23] },
  '13.3': { title: 'Perimeter and physical access control', iso: ['A.7.1', 'A.7.2', 'A.7.4'], greek: [23] },
}

/** The points of NIS2 Art. 21(2) that each chapter, or point, of the Regulation refers to. */
const LETTERS: Record<string, string[]> = {
  '1': ['a'],
  '2': ['a'],
  '3': ['b'],
  '4': ['c'],
  '5': ['d'],
  '6': ['e'],
  '7': ['f'],
  '8': ['g'],
  '9': ['h'],
  '10': ['i'],
  '11': ['i'],
  '11.7': ['j'],
  '12': ['i'],
  '13.1': ['c'],
  '13.2': ['e'],
  '13.3': ['i'],
}

/** The NIS2 article behind a point of the Regulation, such as "Art. 21(2)(j)" for point 11.7. */
export function articlesForPoint(point: string): string[] {
  const letters = LETTERS[point] ?? LETTERS[point.split('.')[0]] ?? []
  return letters.map((letter) => `Art. 21(2)(${letter})`)
}

/** The NIS2 articles that ENISA's table connects with an Annex A control. */
export function articlesForControl(control: string): string[] {
  const points = Object.keys(ENISA_POINTS).filter((point) =>
    ENISA_POINTS[point].iso.includes(control),
  )
  return [...new Set(points.flatMap(articlesForPoint))].sort()
}

/**
 * Article 4 of the Decision puts the duties on top management: approve the programme, oversee it and
 * evaluate it regularly. ENISA's table connects this article with training only.
 */
const OWN_READING: Partial<Record<QuestionId, number[]>> = { 'GOV-1': [4], 'SUP-5': [4] }

/** The articles of Ministerial Decision 1689/2025 behind a question. */
export function greekArticles({ id, enisa }: Pick<Question, 'id' | 'enisa'>): number[] {
  const listed = enisa.flatMap((point) => ENISA_POINTS[point].greek)
  return [...new Set([...listed, ...(OWN_READING[id] ?? [])])].sort((a, b) => a - b)
}
