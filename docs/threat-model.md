# Threat model

Last reviewed on 28 December 2026, for version 2.0.0. It covers the web app, its hosting and this
repository.

## What is worth protecting

A finished assessment is a list of a company's weak spots, sorted by urgency, sometimes with the
names of the people in charge. In the wrong hands it is a shopping list for an attack. The second
asset is trust in the result: a wrong "out of scope" or a flattering score can do more harm than no
result at all.

## How data moves

```text
Browser                                                   Internet
+--------------------------------------------------+
|  Form fields  ->  React state  ->  localStorage  |      Vercel serves static files only.
|                        |                         | <--- It sees the request (IP address, time,
|                        +->  CSV, PDF, backup     |      browser), never an answer.
|  Backup file  ->  parseBackup()  ->  state       |
+--------------------------------------------------+
```

There is no backend, account, cookie or analytics. Data enters in three ways: typing, `localStorage`
and a backup file. The last two are treated as untrusted.

## Threats and measures

| # | Threat | Measure | Where | Remaining risk |
| - | ------ | ------- | ----- | -------------- |
| 1 | **Script injection** through a company name, note or backup | React escapes all text, and the code never sets raw HTML. The Content Security Policy allows only scripts from the site itself | `vercel.json`, `e2e/assessment.e2e.ts` | Low |
| 2 | **Data leaves the browser** through a hacked dependency | `connect-src 'self'`, `form-action 'none'` and `img-src 'self'` block requests to other sites. The browser tests fail on any foreign request | `vercel.json`, `e2e/fixtures.ts` | Low. A script could still navigate the page to another address |
| 3 | **Formula injection**: a note like `=HYPERLINK(...)` runs when the CSV is opened | Cells that start with `=`, `+`, `-`, `@`, tab or carriage return get an apostrophe | `src/lib/csv.ts` | Low |
| 4 | **Manipulated backup file** | 1 MB limit, a check of the format, and a parser that copies known fields only and shortens long texts. The app asks before it replaces data | `src/lib/backup.ts`, `src/lib/storage.ts` | Low. A backup with false answers looks like a real one, because files are not signed |
| 5 | **Shared computer**: the next user opens the browser and reads the assessment | A visible *Clear my data* button, and a note in the footer about where answers are kept | `src/components/Footer.tsx` | **Medium.** `localStorage` and exported files are not encrypted |
| 6 | **Hacked dependency or build** | Few dependencies, a lockfile with checksums, `npm ci`, `npm audit` and CodeQL in CI, GitHub Actions pinned to commit hashes, monthly Dependabot updates | `.github/` | Medium. A new malicious release can pass all of these checks |
| 7 | **Clickjacking**: the page is loaded inside another one | `frame-ancestors 'none'` and `X-Frame-Options: DENY` | `vercel.json` | Low |
| 8 | **Stolen GitHub or Vercel account** publishes a changed app | Not something the code can prevent. It needs two-factor authentication and branch protection on both accounts | Account settings | **Depends on the owner** |
| 9 | **Misleading result**: a company relies on a wrong score or scope | Open rules, a cap below *Strong* while a high-priority gap is open, written reasons for exclusions, references tested against ENISA's table, and a warning when the content is over a year old | `src/lib/`, `src/data/` | **Medium.** Answers are self-reported and nobody qualified has reviewed the content |

## Accepted risks

- **No encryption in the browser.** A key would have to live next to the data or come from a password
  that users can lose. For a self-assessment, clearing the data is the simpler protection.
- **`style` attributes set by React.** They go through the browser's own interface for styles, which
  the policy allows. Inline `<style>` tags and `style="..."` in HTML stay blocked.
- **Request logs at the hosting provider.** Every web server sees the address of its visitors.

## When to review this again

After adding a backend, an account system, a third-party script or a new kind of import, and at least
once a year together with the legal content.
