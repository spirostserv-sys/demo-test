# NIS2 & ISO 27001 Readiness Checker

[![CI](https://github.com/spirostserv-sys/demo-test/actions/workflows/ci.yml/badge.svg)](https://github.com/spirostserv-sys/demo-test/actions/workflows/ci.yml)
[![CodeQL](https://github.com/spirostserv-sys/demo-test/actions/workflows/codeql.yml/badge.svg)](https://github.com/spirostserv-sys/demo-test/actions/workflows/codeql.yml)

A browser-based self-assessment for small and mid-size companies. It shows whether NIS2 is likely to
apply to them, where they stand on cybersecurity governance, risk and compliance (GRC), and what to
fix first. Available in English and Greek.

**[Open the live demo](https://nis2-iso27001-readiness-checker.vercel.app/?lang=en)** and choose *Load
demo company* to see a finished report. **[Δείτε το στα ελληνικά](https://nis2-iso27001-readiness-checker.vercel.app/?lang=el)**
με τις αντιστοιχίσεις στον ν. 5160/2024.

> Educational self-assessment tool; does not constitute legal advice, an audit, or proof of
> compliance with NIS2 / ISO 27001.

![Results dashboard with the NIS2 applicability, a readiness score, a chart by domain and an action plan](docs/dashboard.png)

## The business problem

NIS2 and ISO/IEC 27001 are written for lawyers and auditors. A 60-person company without a
compliance team still has to answer practical questions: does this law apply to us, which controls
do we already have, which ones are missing, and where should the next euro go?

This tool turns the core requirements into 24 plain-language questions. The result is a readiness
score, a risk level, a prioritised action plan and a Statement of Applicability that a manager can
take into the next meeting. It also helps companies outside the direct scope of NIS2 that are asked
for the same controls by their customers.

## Why this exists vs. National Authority tools

It is a quick, non-technical first step before the official tools, not a replacement for them.

The Greek National Cybersecurity Authority offers its own
[self-assessment tool](https://cyber.gov.gr/ergaleio-aytoaxiologisis-kyvernoasfaleias-tis-eak-pleon-kai-se-diadiktyaki-efarmogi/),
with 19 sections and 234 control points. That depth is right for the person who runs security. It is
a lot for a manager who has never seen a risk register.

|          | This tool                                      | National Authority tool             |
| -------- | ---------------------------------------------- | ----------------------------------- |
| Length   | 24 questions                                   | 234 control points                  |
| Result   | Likely NIS2 scope, first priorities, SoA draft | Detailed view of the security level |
| Standing | Educational project, no official status        | Published by the national authority |

A company that falls under the law should continue with the official tool and professional advice.

## Features

- **NIS2 applicability check.** Sector, headcount, turnover and special cases lead to *Likely
  Essential Entity*, *Likely Important Entity* or *Likely Out of Scope*, with the Annex and Article
  behind the result.
- **24 questions in 5 domains.** Each one cites its NIS2 article and its ISO/IEC 27001:2022 clause or
  Annex A control, and explains in simple words why it matters. Together they touch all ten measures
  listed in NIS2 Art. 21(2). Two questions, ISMS scope and Statement of Applicability, come from ISO
  27001 alone and cite no NIS2 article.
- **Statement of Applicability for all 93 Annex A controls.** Your answers fill in the 30 controls
  they cover. The others are listed as *To decide*, so nothing is quietly assumed to be fine.
- **No silent exclusions.** *Not Applicable* needs a written reason. Until there is one, the question
  or control counts as undecided.
- **Greek law.** In Greek, each question also names the matching articles of Law 5160/2024 and
  Ministerial Decision 1689/2025, and the related items of the national authority's own tool.
- **Dashboard and action plan.** Readiness score, risk level, a breakdown by domain and every open
  gap with concrete steps, most urgent first. Evidence, owner and due date are optional.
- **Progress over time.** The report records the score and the open gaps for each day on which the
  result changed.
- **Exports.** PDF report on A4, action plan and SoA as CSV for English and Greek Excel, and a backup
  file to move an assessment to another browser.
- **One-click demo.** A sample courier company opens a finished report. It never overwrites your own
  answers.
- **Private by design.** There is no backend, account or tracking. Answers are stored in the
  browser's `localStorage`, and you can delete them at any time. A strict Content Security Policy
  blocks requests to other sites.
- **Accessible.** Works with the keyboard, on phones from 320 px, and in dark and light themes. Every
  screen passes automated WCAG 2.2 AA checks in both languages.

![Statement of Applicability with all 93 Annex A controls](docs/soa.png)

![NIS2 applicability step for a small cloud company](docs/scope.png)

![Assessment screen with the required reason for a control that does not apply](docs/assessment.png)

![Assessment screen in Greek, with references to NIS2, Law 5160/2024, Ministerial Decision 1689/2025 and ISO 27001](docs/greek.png)

## Security

A finished assessment lists a company's weak spots, so the app is built to keep it in the browser.

| Topic | What is in place |
| --- | --- |
| Threat model | [Nine threats](docs/threat-model.md) with their measures and the risk that remains |
| Browser | Content Security Policy without inline scripts, no framing, no referrer. The browser tests run with the same headers and fail on any request to another site |
| Untrusted input | Backup files and stored data are parsed field by field. CSV cells cannot start a formula |
| Supply chain | Lockfile, `npm audit` and [CodeQL](https://codeql.github.com) on every push, GitHub Actions pinned to commit hashes, monthly Dependabot updates |
| Reporting a flaw | [SECURITY.md](SECURITY.md) |

[Design decisions](docs/decisions.md) explains the main choices and what each one costs.

## Methodology & Limitations

### NIS2 applicability

The check follows Articles 2 and 3 of Directive (EU) 2022/2555 and the size classes of
Recommendation 2003/361/EC. A company moves up a size class when its headcount passes the limit, or
when **both** its turnover and its balance sheet total do.

|                  | Micro or small      | Medium              | Large               |
| ---------------- | ------------------- | ------------------- | ------------------- |
| Annex I sector   | Likely out of scope | Likely important    | Likely essential    |
| Annex II sector  | Likely out of scope | Likely important    | Likely important    |
| Any other sector | Likely out of scope | Likely out of scope | Likely out of scope |

Special cases, such as DNS providers, public telecom providers and critical entities, can be covered
at any size. The rules are in `src/lib/scope.ts`, and each result names its articles.

### Scoring

| Answer         | Points                                              |
| -------------- | --------------------------------------------------- |
| Implemented    | 2                                                   |
| In Progress    | 1                                                   |
| Not Started    | 0                                                   |
| Not Applicable | Left out completely, but only with a written reason |

**Readiness score** = points earned / points possible for the applicable questions.

| Score     | Risk level |
| --------- | ---------- |
| 80 – 100% | Strong     |
| 60 – 79%  | Moderate   |
| 40 – 59%  | High       |
| 0 – 39%   | Critical   |

An average can hide one dangerous hole: a company could reach 96% without multi-factor
authentication. **Strong therefore also requires that no high-priority gap is open.** Otherwise the
level stays at Moderate.

**Priority** depends on how critical the control is and how far the work has got:

|                  | Not Started | In Progress |
| ---------------- | ----------- | ----------- |
| Critical control | High        | Medium      |
| Standard control | Medium      | Low         |

### How the critical controls were chosen

Eight of the 24 controls are marked as critical, for one of two reasons:

- **A single gap can lead to a major incident or stop the company from recovering:** risk
  assessment, patching, multi-factor authentication, admin access, the incident response plan, and
  tested backups.
- **They carry the core NIS2 duties of management and reporting:** management approval and oversight
  (Art. 20), and incident reporting (Art. 23).

This is a judgement call. Neither NIS2 nor ISO 27001 ranks controls or defines a score. Someone with
a different risk profile could reasonably choose others, for example encryption. The flags and
thresholds are in `src/data/`.

### How the references were checked

Each question names the points of Commission Implementing Regulation (EU) 2024/2690 that it belongs
to. A test compares its NIS2 and ISO 27001 references with
[ENISA's mapping table](https://www.enisa.europa.eu/publications/nis2-technical-implementation-guidance)
(version 1.2) for the same points. A reference that is not in the table must be explained in the
code, otherwise the build fails. At the moment there is one.

[docs/mapping.md](docs/mapping.md) shows the whole mapping: all questions and all 93 controls. If you
find a mistake, please use the
[correction form](https://github.com/spirostserv-sys/demo-test/issues/new?template=mapping-correction.yml).

ENISA calls its table advisory. It was made for the digital providers that the Regulation covers,
such as cloud and DNS services, and it does not say that ISO 27001 and NIS2 are equivalent.

The app shows when the content was last compared with its sources, and warns visitors once that is
more than a year ago.

### AI-assisted development

The code, the questions, the translation, the mapping and the choice of critical controls were
drafted with [Claude Code](https://claude.com/claude-code). The comparison with the Directive, Law
5160/2024, Ministerial Decision 1689/2025 and ENISA's table was also done with AI assistance. The text
of ISO/IEC 27001 is sold under copyright and was not consulted, so the descriptions of its controls
are **[VERIFY]**. No qualified auditor or lawyer has reviewed the content.

### Limitations

- 24 questions cover the core topics, not every requirement. They touch 30 of the 93 Annex A controls.
  The other 63 need your own decision in the SoA.
- An SoA from this tool is a draft. ISO/IEC 27001 also expects a reason for each control you include,
  based on your own risk assessment.
- Answers are self-reported. The tool does not test whether a control works.
- The applicability check leaves out public administration, domain name registration services, and
  operators that were designated under the first NIS Directive.
- NIS2 is a directive, so each EU country applies it through its own law, which can cover more
  organisations. The national authority has the final word.
- Financial entities follow DORA for ICT risk and incident reporting. The questions do not cover it.
- The law is moving. On 20 January 2026 the Commission proposed
  [amendments to NIS2](https://oeil.europarl.europa.eu/oeil/en/document-summary?id=1884097)
  (2026/0012(COD)). The tool follows the Directive as adopted in 2022. Check the state of the proposal
  before you rely on a result **[VERIFY]**.
- Answers and exported files are not encrypted. Do not leave them on a shared computer.
- This project is not affiliated with ISO, the EU or any national authority.

### Greek framework

The scope check uses the Directive, so that it works for any EU country. Greece applies it through Law
5160/2024 (Government Gazette A 195/27.11.2024). The main articles correspond like this:

| Topic                            | NIS2    | Law 5160/2024 |
| -------------------------------- | ------- | ------------- |
| Scope                            | Art. 2  | Art. 3        |
| Essential and important entities | Art. 3  | Art. 4        |
| Management duties and training   | Art. 20 | Art. 14       |
| Risk management measures         | Art. 21 | Art. 15       |
| Incident reporting               | Art. 23 | Art. 16       |

Ministerial Decision 1689/2025 (Government Gazette B 2186/06.05.2025) adds a national framework of
cybersecurity requirements for essential and important entities. The articles shown for it come from
ENISA's table, and from Article 4 of the Decision for the duties of management. Later decisions were
not reviewed. One of them concerns the reporting of significant incidents (Government Gazette B
7601/16.12.2026) **[VERIFY]**.

## Tech stack

- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) for development and builds
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Recharts](https://recharts.org) for the domain chart
- [Vitest](https://vitest.dev) for unit tests, [Playwright](https://playwright.dev) and
  [axe](https://github.com/dequelabs/axe-core) for browser and accessibility tests
- GitHub Actions for tests and CodeQL on every push to `main`

## Run it locally

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/spirostserv-sys/demo-test.git nis2-iso27001-readiness-checker
cd nis2-iso27001-readiness-checker
npm install
npm run dev
```

Then open the address shown in the terminal, usually <http://localhost:5173>.

| Command            | What it does                                                             |
| ------------------ | ------------------------------------------------------------------------ |
| `npm run dev`      | Starts the development server                                            |
| `npm test`         | Runs the unit tests, including the mapping check                         |
| `npm run test:e2e` | Builds the site and tests it in Chromium with the real security headers  |
| `npm run build`    | Checks types and builds the site into `dist/`                            |
| `npm run preview`  | Serves the finished build locally                                        |

The browser tests need Chromium once: `npx playwright install chromium`.

The build is a static site with relative paths, so `dist/` can be hosted anywhere. The security
headers, including the Content Security Policy, are set in `vercel.json` and apply on Vercel. Another
host needs its own configuration for them.

## Project structure

```text
src/
  data/         Questions, controls, sectors, ENISA's table, sources and the demo company
  i18n/         All texts in English and Greek
  lib/          Scope check, scoring, SoA, history, exports, backup and storage, with unit tests
  hooks/        Assessment state, including the separate demo mode
  components/   Screens and interface elements
e2e/            Browser tests: complete assessment, SoA, backup, security and accessibility
docs/           Mapping, threat model and design decisions
```

To change a question, edit its references in `src/data/questions.ts` and its text in
`src/i18n/content.en.ts` and `content.el.ts`. The tests show whether the references still agree with
ENISA's table. `npm test -- -u` then updates `docs/mapping.md`.

## Credits

The mapping between NIS2, ISO/IEC 27001 and Greek law builds on the mapping table of ENISA's *NIS2
Technical Implementation Guidance*, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
This project uses three of its columns and writes the references in its own format.

## About this project

A project in cybersecurity governance, risk and compliance, and part of a
[cybersecurity portfolio](https://github.com/spirostserv-sys). Its technical counterpart is a lab that
[finds an SSH password attack and drafts the NIS2 incident report](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/labs/01-ssh-login-attacks).

Changes are listed in the [changelog](CHANGELOG.md).
