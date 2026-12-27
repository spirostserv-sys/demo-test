# NIS2 & ISO 27001 Readiness Checker

A browser-based self-assessment that shows small and mid-size companies where they stand on
cybersecurity governance, risk and compliance (GRC), and what to fix first.

**[Open the live demo](https://nis2-iso27001-readiness-checker.vercel.app)** and choose *Load demo company* to see a
finished report.

![Results dashboard with a readiness score, a chart by domain and an action plan](docs/dashboard.png)

## The business problem

NIS2 and ISO/IEC 27001 are written for lawyers and auditors. A 30-person company without a
compliance team still has to answer practical questions: which controls do we already have, which
ones are missing, and where should the next euro go?

This tool turns the core requirements into 20 plain-language questions. The result is a score, a
risk level and a prioritised action plan that a manager can take into the next meeting. It also
helps companies outside the direct scope of NIS2 that are asked for the same controls by their
customers.

## Features

- **Company profile.** Name, sector and size, shown on the report.
- **20 questions in 5 domains.** Each one cites its NIS2 article and ISO/IEC 27001:2022 clause or
  Annex A control, and explains in simple words why it matters. Together they touch all ten
  measures listed in NIS2 Art. 21(2).
- **Executive dashboard.** Overall score, risk level and a breakdown by domain.
- **Prioritised action plan.** Every open gap with concrete remediation steps, most urgent first.
- **Exports.** Print or save as PDF with a dedicated A4 layout, or download the plan as CSV.
- **One-click demo.** A sample company opens a finished report. It never overwrites your own answers.
- **Private by design.** There is no backend, account or tracking. Answers are stored in the
  browser's `localStorage`, and you can delete them at any time.
- **Accessible.** Works with the keyboard, on phones, and in dark and light themes. Status is always
  shown with an icon and a word, never with colour alone.

![Assessment screen with one question answered per control](docs/assessment.png)

## How the scoring works

| Answer         | Points              |
| -------------- | ------------------- |
| Implemented    | 2                   |
| In Progress    | 1                   |
| Not Started    | 0                   |
| Not Applicable | Left out completely |

**Score** = points earned / points possible for the applicable questions.

| Score     | Risk level |
| --------- | ---------- |
| 80 – 100% | Strong     |
| 60 – 79%  | Moderate   |
| 40 – 59%  | High       |
| 0 – 39%   | Critical   |

An average can hide one dangerous hole: a company could reach 95% without multi-factor
authentication. **Strong therefore also requires that no high-priority gap is open.** Otherwise the
level stays at Moderate.

**Priority** depends on how critical the control is and how far the work has got:

|                  | Not Started | In Progress |
| ---------------- | ----------- | ----------- |
| Critical control | High        | Medium      |
| Standard control | Medium      | Low         |

The thresholds and the choice of critical controls are judgement calls made for this tool. Neither
NIS2 nor ISO 27001 defines a score. You can change them in `src/data/`.

## Tech stack

- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) for development and builds
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Recharts](https://recharts.org) for the domain chart
- [Vitest](https://vitest.dev) for unit tests

## Run it locally

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/spirostserv-sys/demo-test.git nis2-iso27001-readiness-checker
cd nis2-iso27001-readiness-checker
npm install
npm run dev
```

Then open the address shown in the terminal, usually <http://localhost:5173>.

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Starts the development server                  |
| `npm test`        | Runs the unit tests                            |
| `npm run build`   | Checks types and builds the site into `dist/`  |
| `npm run preview` | Serves the finished build locally              |

The build is a static site with relative paths, so `dist/` can be hosted anywhere, including GitHub
Pages, Netlify and Vercel.

## Project structure

```text
src/
  data/         Questions, answer options, risk thresholds and the demo company
  lib/          Scoring, CSV export and localStorage, with unit tests
  hooks/        Assessment state, including the separate demo mode
  components/   Screens and interface elements
  App.tsx       Navigation between the three steps
```

To change a question or its remediation steps, edit `src/data/questions.ts`. No other file needs to
change.

## Limitations

- This is an **educational self-assessment**. It is not legal advice, an audit or proof of compliance.
- 20 questions cover the core topics, not every requirement. ISO/IEC 27001:2022 has 93 Annex A
  controls plus the management system clauses.
- NIS2 is a directive, so each EU country applies it through its own law. Check the rules and the
  reporting authority in your country.
- References point to Directive (EU) 2022/2555 and ISO/IEC 27001:2022. The standard's text is
  copyrighted and is not reproduced here. This project is not affiliated with ISO or the EU.

## About this project

Built as a portfolio project with AI-assisted development, using
[Claude Code](https://claude.com/claude-code).
