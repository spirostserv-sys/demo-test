# Design decisions

The choices that shaped this project, and what they cost. Newest first.

## 10. English and Greek in typed dictionaries, without a translation library (2026-12)

`src/i18n` holds one dictionary per language. The Greek one has the type of the English one, so a
missing text stops the build. A library would add loading and plural rules that two languages do not
need. **Cost:** a third language with complex plurals would need more than this.

## 9. The mapping is checked by a test, not by a promise (2026-12)

Each question names the points of Regulation (EU) 2024/2690 it belongs to. A test compares its NIS2
and ISO references with ENISA's table for those points. A difference has to be written down with a
reason, or the build fails. **Cost:** the table was made for certain digital providers and is
advisory. Agreement with it is a good sign, not proof that a reference is right.

## 8. All 93 controls in the SoA, with most of the work done already (2026-12)

ISO/IEC 27001 Clause 6.1.3 d) asks for a decision on every Annex A control. The questionnaire
fills in those it covers, and the rest are shown as *To decide*. Nothing is assumed to be fine.
**Cost:** a longer screen that a first-time visitor will probably not finish in one go.

## 7. Control names in our own words (2026-12)

The text of ISO/IEC 27001 is protected by copyright. The app shows control numbers and short
descriptions written for this project, and tells people to read the standard. **Cost:** the names do
not match the standard word for word.

## 6. Progress is recorded automatically, once per day (2026-12)

A security programme is about improvement, and nobody remembers to press *save result*. Opening the
report stores the score and the number of gaps when they changed. **Cost:** trying out answers can
leave an entry for that day. It is overwritten by the next result on the same day.

## 5. "Not Applicable" needs a reason (2026-12)

Otherwise the easiest way to a better score is to exclude whatever is missing. The rule follows the
idea behind the Statement of Applicability. **Cost:** a minimum of ten characters stops "n/a", not a
bad reason.

## 4. Strong is impossible while a high-priority gap is open (2026-12)

An average can hide one dangerous hole. A company without multi-factor authentication could still
reach 96%. **Cost:** the level can no longer be read from the percentage alone, so the report
explains it whenever the cap applies.

## 3. The score is simple on purpose (2026-12)

Implemented 2, In Progress 1, Not Started 0. No hidden weights, because neither NIS2 nor ISO 27001
defines any. How critical a control is changes the priority of a gap, never the score. **Cost:** two
companies with the same percentage can have very different risks. The action plan shows this.

## 2. The scope check follows the Directive, with Greek law next to it (2026-12)

The rules come from Articles 2 and 3 of NIS2, so the check is useful in every EU country. In Greek,
the matching articles of Law 5160/2024 and Ministerial Decision 1689/2025 are shown as well.
**Cost:** other countries may cover more organisations than the check shows.

## 1. No backend (2026-12)

The answers describe where a company is weak. The safest server is one that never receives them.
**Cost:** no syncing between devices and no shared editing. Backup files cover the first.
