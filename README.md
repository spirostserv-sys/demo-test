# NIS2 & ISO 27001 Readiness Checker

A browser-based self-assessment for small and mid-size companies. It shows whether NIS2 is likely to
apply to them, where they stand on cybersecurity governance, risk and compliance (GRC), and what to
fix first.

**[Open the live demo](https://nis2-iso27001-readiness-checker.vercel.app)** and choose *Load demo
company* to see a finished report.

> Educational self-assessment tool; does not constitute legal advice, an audit, or proof of
> compliance with NIS2 / ISO 27001.

![Results dashboard with the NIS2 applicability, a readiness score, a chart by domain and an action plan](docs/dashboard.png)

## The business problem

NIS2 and ISO/IEC 27001 are written for lawyers and auditors. A 60-person company without a
compliance team still has to answer practical questions: does this law apply to us, which controls
do we already have, which ones are missing, and where should the next euro go?

This tool turns the core requirements into 24 plain-language questions. The result is a readiness
score, a risk level and a prioritised action plan that a manager can take into the next meeting. It
also helps companies outside the direct scope of NIS2 that are asked for the same controls by their
customers.

## Why this exists vs. National Authority tools

It is a quick, non-technical first step before the official tools, not a replacement for them.

The Greek National Cybersecurity Authority offers its own
[self-assessment tool](https://cyber.gov.gr/ergaleio-aytoaxiologisis-kyvernoasfaleias-tis-eak-pleon-kai-se-diadiktyaki-efarmogi/),
with 19 sections and 234 control points. That depth is right for the person who runs security. It is
a lot for a manager who has never seen a risk register.

|          | This tool                                      | National Authority tool             |
| -------- | ---------------------------------------------- | ----------------------------------- |
| Length   | 24 questions                                   | 234 control points                  |
| Result   | Likely NIS2 scope, first priorities, draft SoA | Detailed view of the security level |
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
- **No silent exclusions.** *Not Applicable* needs a written reason. Until there is one, the question
  counts as unanswered and the results stay locked.
- **Evidence, owner and due date** for every question, all optional.
- **Dashboard and action plan.** Readiness score, risk level, a breakdown by domain and every open
  gap with concrete steps, most urgent first.
- **Exports.** PDF report on A4, action plan as CSV, and a draft Statement of Applicability (SoA) as
  CSV. Greek text and Greek Excel settings are supported.
- **One-click demo.** A sample courier company opens a finished report. It never overwrites your own
  answers.
- **Private by design.** There is no backend, account or tracking. Answers are stored in the
  browser's `localStorage`, and you can delete them at any time. A strict Content Security Policy
  stops the page from sending data to other sites.
- **Accessible.** Works with the keyboard, on phones, and in dark and light themes. Status is always
  shown with an icon and a word, never with colour alone.

![NIS2 applicability step for a small cloud company](docs/scope.png)

![Assessment screen with the required reason for a control that does not apply](docs/assessment.png)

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

### AI-assisted development

The code, the questions, the mapping to NIS2 and ISO 27001, and the choice of critical controls were
drafted with [Claude Code](https://claude.com/claude-code). The rules of the applicability check and
the main NIS2 references (Art. 20, 21 and 23) were compared with the text of the Directive on
EUR-Lex, also with AI assistance. The ISO 27001 references were not compared with the standard,
which is sold under copyright **[VERIFY]**. No qualified auditor or lawyer has reviewed the content.

### Limitations

- 24 questions cover the core topics, not every requirement. They refer to 30 of the 93 Annex A
  controls. A real Statement of Applicability has to cover all 93.
- Answers are self-reported. The tool does not test whether a control works.
- The applicability check leaves out public administration, domain name registration services, and
  operators that were designated under the first NIS Directive.
- NIS2 is a directive, so each EU country applies it through its own law, which can cover more
  organisations. The national authority has the final word.
- Financial entities follow DORA for ICT risk and incident reporting. The questions do not cover it.
- This project is not affiliated with ISO, the EU or any national authority.

### Greek framework

The tool uses the Directive as its reference, so that it works for any EU country. Greece applies it
through Law 5160/2024 (Government Gazette A 195/27.11.2024). The main articles correspond like this:

| Topic                            | NIS2    | Law 5160/2024 |
| -------------------------------- | ------- | ------------- |
| Scope                            | Art. 2  | Art. 3        |
| Essential and important entities | Art. 3  | Art. 4        |
| Management duties and training   | Art. 20 | Art. 14       |
| Risk management measures         | Art. 21 | Art. 15       |
| Incident reporting               | Art. 23 | Art. 16       |

Joint Ministerial Decision 1689/2025 (Government Gazette B 2186/06.05.2025) adds a national framework
of cybersecurity requirements for essential and important entities. A Greek mode that maps the
questions to this framework is a possible next step. It is not part of the tool today, and later
decisions were not reviewed **[VERIFY]**.

## Tech stack

- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) for development and builds
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Recharts](https://recharts.org) for the domain chart
- [Vitest](https://vitest.dev) for unit tests
- GitHub Actions runs the tests and the build on every push to `main`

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

The build is a static site with relative paths, so `dist/` can be hosted anywhere. The security
headers, including the Content Security Policy, are set in `vercel.json` and apply on Vercel. Another
host needs its own configuration for them.

## Project structure

```text
src/
  data/         Questions, sectors, answer options, risk thresholds and the demo company
  lib/          NIS2 scope check, scoring, CSV export and localStorage, with unit tests
  hooks/        Assessment state, including the separate demo mode
  components/   Screens and interface elements
  App.tsx       Navigation between the four steps
```

To change a question or its remediation steps, edit `src/data/questions.ts`. No other file needs to
change.

## About this project

A portfolio project in cybersecurity governance, risk and compliance.
