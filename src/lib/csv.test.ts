import { describe, expect, it } from 'vitest'
import { DEMO_STATE } from '../data/demo'
import { actionPlanFilename, actionPlanToCsv } from './csv'
import { findGaps } from './scoring'

describe('action plan CSV', () => {
  it('writes a header and one record per gap, quoting multi-line cells', () => {
    const gaps = findGaps({ 'ACC-1': 'not-started' })
    const csv = actionPlanToCsv(gaps)
    expect(csv.startsWith('Priority,Control ID,Control gap,Domain,Status,')).toBe(true)
    expect(csv).toContain('\r\nHigh,ACC-1,Multi-factor authentication,Access Control & Identity,')
    expect(csv).toMatch(/"1\. [^"]+\n2\. [^"]+\n3\. [^"]+"\r\n$/)
  })

  it('has one CRLF-terminated record per gap plus the header', () => {
    const gaps = findGaps(DEMO_STATE.answers)
    expect(actionPlanToCsv(gaps).match(/\r\n/g)).toHaveLength(gaps.length + 1)
  })

  it('builds a safe file name from any company name', () => {
    expect(actionPlanFilename('Acme Logistics (Demo)')).toBe('acme-logistics-demo-gap-analysis.csv')
    expect(actionPlanFilename('Καφές & Σία')).toBe('καφές-σία-gap-analysis.csv')
    expect(actionPlanFilename('../..')).toBe('company-gap-analysis.csv')
  })
})
