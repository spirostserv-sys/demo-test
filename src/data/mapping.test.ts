import { describe, expect, it } from 'vitest'
import { TRANSLATIONS } from '../i18n'
import { greekLawArticle } from '../lib/references'
import { CONTROLS } from './controls'
import { articlesForControl, articlesForPoint, ENISA_POINTS, greekArticles } from './enisa'
import { DOCUMENTED_DIFFERENCES, unexplainedDifferences } from './mapping'
import { QUESTIONS } from './questions'

const { t } = TRANSLATIONS.en

describe('ENISA mapping table', () => {
  it('only refers to controls that exist in Annex A', () => {
    for (const [point, { iso }] of Object.entries(ENISA_POINTS)) {
      for (const ref of iso) {
        if (!ref.startsWith('Clause ')) expect(CONTROLS, `${point}: ${ref}`).toContain(ref)
      }
    }
  })

  it('connects every point with a measure of NIS2 Art. 21(2), and covers all ten', () => {
    const articles = Object.keys(ENISA_POINTS).map(articlesForPoint)
    expect(articles.every((list) => list.length > 0)).toBe(true)
    expect(new Set(articles.flat()).size).toBe(10)
  })

  it('gives multi-factor authentication its own measure', () => {
    expect(articlesForPoint('11.6')).toEqual(['Art. 21(2)(i)'])
    expect(articlesForPoint('11.7')).toEqual(['Art. 21(2)(j)'])
    expect(articlesForControl('A.8.5')).toContain('Art. 21(2)(j)')
  })
})

describe('questions compared with the ENISA table', () => {
  it('has no reference that is neither in the table nor explained', () => {
    expect(unexplainedDifferences()).toEqual([])
  })

  it('documents only differences that still exist', () => {
    for (const [id, references] of Object.entries(DOCUMENTED_DIFFERENCES)) {
      const question = QUESTIONS.find((item) => item.id === id)!
      const listed = question.enisa.flatMap((point) => ENISA_POINTS[point].iso)
      for (const ref of Object.keys(references)) {
        expect(question.iso).toContain(ref)
        expect(listed).not.toContain(ref)
      }
    }
  })

  it('leaves out only the questions that the Regulation does not cover', () => {
    const unlinked = QUESTIONS.filter(({ enisa }) => enisa.length === 0)
    expect(unlinked.map(({ id }) => id)).toEqual(['GOV-5', 'RSK-5', 'SUP-3'])
  })

  // Run `npm test -- -u` after a deliberate change, and review the difference in Git.
  it('matches the published mapping', async () => {
    const cell = (items: (string | number)[]) => items.join(', ') || '-'
    const table = (header: string[], rows: string[][]) =>
      [header, header.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n')

    const questions = table(
      [
        'Question',
        'Topic',
        'NIS2',
        'Law 5160/2024',
        'MD 1689/2025',
        'Reg. 2024/2690',
        'ISO/IEC 27001:2022',
        'Authority tool v6',
      ],
      QUESTIONS.map((question) => {
        const { id, nis2, iso, enisa, national } = question
        return [
          id,
          t.questions[id].title,
          cell(nis2),
          cell(nis2.map((ref) => greekLawArticle(ref).replace('Άρθρο', 'Art.'))),
          cell(greekArticles(question).map((article) => `Art. ${article}`)),
          cell(enisa),
          cell(iso),
          cell(national),
        ]
      }),
    )
    const controls = table(
      ['Control', 'Short description', 'NIS2', 'Questions'],
      CONTROLS.map((id) => [
        id,
        t.controls[id],
        cell(articlesForControl(id)),
        cell(QUESTIONS.filter(({ iso }) => iso.includes(id)).map((question) => question.id)),
      ]),
    )
    const differences = Object.entries(DOCUMENTED_DIFFERENCES).flatMap(([id, references]) =>
      Object.entries(references).map(([ref, reason]) => `- **${id}, ${ref}.** ${reason}`),
    )

    await expect(`# Mapping

This file is written by \`src/data/mapping.test.ts\` from the data that the app uses. Do not edit it by
hand. The test fails when the file and the data differ.

## Questions

${questions}

GOV-5 and RSK-5 come from ISO/IEC 27001 alone. SUP-3 is about reporting to authorities, which
Regulation (EU) 2024/2690 does not cover.

### Differences from the ENISA table

The NIS2 and ISO references above were compared with the points of Regulation (EU) 2024/2690 in the
same row. These are the only ISO references that the table does not list:

${differences.join('\n')}

The articles of Ministerial Decision 1689/2025 also come from the table, except Article 4 for GOV-1
and SUP-5. That article lists the duties of top management and was read in the Decision itself.

## Annex A controls

The NIS2 column follows from the ENISA table. A control without an article is not necessarily
irrelevant to NIS2. The table simply does not mention it. Short descriptions were written for this
project and are not the text of the standard.

${controls}

## Sources

- ENISA, *NIS2 Technical Implementation Guidance* and its mapping table, version 1.2 of 21 August
  2025, <https://www.enisa.europa.eu/publications/nis2-technical-implementation-guidance>, licensed
  under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This project uses three of its
  columns and writes all references in the same way. ENISA calls the table advisory. It is not
  legally binding and does not show that the frameworks are equivalent.
- Directive (EU) 2022/2555 (NIS2) and Commission Implementing Regulation (EU) 2024/2690.
- Greek Law 5160/2024 (Government Gazette A 195/27.11.2024) and Ministerial Decision 1689/2025
  (Government Gazette B 2186/06.05.2025).
- Self-assessment tool of the Greek National Cybersecurity Authority, version 6. The item numbers
  were chosen for this project.
`).toMatchFileSnapshot('../../docs/mapping.md')
  })
})
