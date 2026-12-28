# Security policy

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use **Security > Report a vulnerability** on
this repository instead. If that button is missing, open an issue that says only that you would like
to report something in private.

Helpful details are the affected page or file, the steps to reproduce it, and what an attacker could
gain. This is a project of one person, so there is no guaranteed response time and no reward.

## Supported version

Only the latest version on `main` is supported. The live site is always built from it.

## In scope

- Anything that makes the app run foreign code, for example through a company name, a note or a
  backup file.
- Anything that sends an assessment to another server.
- A CSV export that runs as a formula when it is opened in a spreadsheet.
- A mistake in the scope check or the score that hides a legal duty or an open high-priority gap.

Wrong or outdated legal references are not security problems. Please report them with the
[mapping correction form](https://github.com/spirostserv-sys/demo-test/issues/new?template=mapping-correction.yml).

The [threat model](docs/threat-model.md) explains which risks were considered and which remain.
