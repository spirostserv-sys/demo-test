# Changelog

Versions follow [Semantic Versioning](https://semver.org). For this project, a change of the scoring
rules or of the backup format is a major change.

## 2.0.0 - 2026-12-28

### Added

- Statement of Applicability for all 93 Annex A controls, filled in from the questionnaire and
  exported as CSV.
- Greek as a second language, with the matching articles of Law 5160/2024 and Ministerial Decision
  1689/2025.
- Progress over time: score and open gaps for each day on which the result changed.
- Backup and restore as a JSON file.
- A list of sources with the date of the last check, and a warning when it is over a year old.
- NIS2 and ISO 27001 references compared with ENISA's mapping table by a test, and published in
  `docs/mapping.md`.
- Browser tests with accessibility checks, CodeQL, a dependency audit and Dependabot.
- Security policy, threat model and design decisions.

### Changed

- References after the comparison with ENISA's table: RSK-3 cites Art. 21(2)(a), ACC-5 cites
  Art. 21(2)(c), (e) and (i), and SUP-4 also cites Art. 21(2)(a).
- The SoA export has one row per Annex A control instead of one per question.

## 1.1.0 - 2026-12

- NIS2 applicability check, 24 questions, required reasons for *Not Applicable*, evidence, owner and
  due date, SoA export, security headers.

## 1.0.0 - 2026-12

- First version: company profile, questionnaire, dashboard, action plan and CSV export.
