# Mapping

This file is written by `src/data/mapping.test.ts` from the data that the app uses. Do not edit it by
hand. The test fails when the file and the data differ.

## Questions

| Question | Topic | NIS2 | Law 5160/2024 | MD 1689/2025 | Reg. 2024/2690 | ISO/IEC 27001:2022 | Authority tool v6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GOV-1 | Management accountability | Art. 20(1) | Art. 14(1) | Art. 4, Art. 6 | 1.1 | Clause 5.1, A.5.4 | 1.7, 1.9 |
| GOV-2 | Information security policy | Art. 21(2)(a) | Art. 15(2)(α) | Art. 6 | 1.1 | Clause 5.2, A.5.1 | 1.8, 1.9 |
| GOV-3 | Security roles and responsibilities | Art. 21(2)(a) | Art. 15(2)(α) | Art. 7 | 1.2 | Clause 5.3, A.5.2 | 1.2, 1.3 |
| GOV-4 | Security awareness and training | Art. 20(2), Art. 21(2)(g) | Art. 14(2), Art. 15(2)(ζ) | Art. 4, Art. 21 | 8.1, 8.2 | Clause 7.3, A.6.3 | 13.2, 13.3 |
| GOV-5 | Scope of the management system | - | - | - | - | Clause 4.3 | - |
| RSK-1 | Asset inventory | Art. 21(2)(i) | Art. 15(2)(θ) | Art. 11 | 12.4 | A.5.9 | 2.3 |
| RSK-2 | Cyber risk assessment | Art. 21(2)(a) | Art. 15(2)(α) | Art. 5 | 2.1 | Clause 6.1.2, Clause 8.2 | 1.14, 1.15 |
| RSK-3 | Risk treatment plan | Art. 21(1), Art. 21(2)(a) | Art. 15(1), Art. 15(2)(α) | Art. 5 | 2.1 | Clause 6.1.3, Clause 8.3 | 1.14 |
| RSK-4 | Vulnerability and patch management | Art. 21(2)(e) | Art. 15(2)(ε) | Art. 5, Art. 17 | 6.6, 6.10 | A.8.8 | 3.5, 15.2, 15.3 |
| RSK-5 | Statement of Applicability | - | - | - | - | Clause 6.1.3 d) | - |
| ACC-1 | Multi-factor authentication | Art. 21(2)(j) | Art. 15(2)(ι) | Art. 13 | 11.7 | A.8.5 | 6.3, 6.4 |
| ACC-2 | Least privilege and admin accounts | Art. 21(2)(i) | Art. 15(2)(θ) | Art. 13 | 11.1, 11.3 | A.5.15, A.8.2 | 5.9, 5.12 |
| ACC-3 | Joiners, movers and leavers | Art. 21(2)(i) | Art. 15(2)(θ) | Art. 10, Art. 13 | 10.3, 11.2, 11.5 | A.5.16, A.5.18, A.6.5 | 5.3, 5.4 |
| ACC-4 | Encryption of data and devices | Art. 21(2)(h) | Art. 15(2)(η) | Art. 22 | 9.1 | A.8.24 | 12.2, 12.3 |
| ACC-5 | Physical and environmental security | Art. 21(2)(c), Art. 21(2)(e), Art. 21(2)(i) | Art. 15(2)(γ), Art. 15(2)(ε), Art. 15(2)(θ) | Art. 23 | 13.1, 13.2, 13.3 | A.7.1, A.7.2, A.7.5, A.7.11 | 16.1, 16.6 |
| INC-1 | Incident response plan | Art. 21(2)(b) | Art. 15(2)(β) | Art. 24 | 3.1, 3.5 | A.5.24, A.5.26 | 18.2, 18.7 |
| INC-2 | Logging and monitoring | Art. 21(2)(b) | Art. 15(2)(β) | Art. 24 | 3.2 | A.8.15, A.8.16 | 9.2, 9.5 |
| INC-3 | Backups and restore tests | Art. 21(2)(c) | Art. 15(2)(γ) | Art. 25 | 4.2 | A.8.13 | 17.5, 17.7 |
| INC-4 | Business continuity and crisis management | Art. 21(2)(c) | Art. 15(2)(γ) | Art. 25 | 4.1, 4.3 | A.5.29, A.5.30 | 19.2, 19.3 |
| SUP-1 | Supplier risk management | Art. 21(2)(d), Art. 21(3) | Art. 15(2)(δ), Art. 15(3) | Art. 12 | 5.1 | A.5.19, A.5.21 | 14.2 |
| SUP-2 | Security in supplier contracts | Art. 21(2)(d) | Art. 15(2)(δ) | Art. 12 | 5.1 | A.5.20 | 14.3, 14.4 |
| SUP-3 | Incident reporting to authorities | Art. 23(4) | Art. 16(4) | - | - | A.5.5, A.5.31 | - |
| SUP-4 | Internal audit and effectiveness review | Art. 21(2)(a), Art. 21(2)(f) | Art. 15(2)(α), Art. 15(2)(στ) | Art. 8, Art. 18 | 2.3, 7.1 | Clause 9.2, A.5.35 | 1.19, 15.4 |
| SUP-5 | Management review | Art. 20(1), Art. 21(2)(f) | Art. 14(1), Art. 15(2)(στ) | Art. 4, Art. 18 | 7.1 | Clause 9.3 | - |

GOV-5 and RSK-5 come from ISO/IEC 27001 alone. SUP-3 is about reporting to authorities, which
Regulation (EU) 2024/2690 does not cover.

### Differences from the ENISA table

The NIS2 and ISO references above were compared with the points of Regulation (EU) 2024/2690 in the
same row. These are the only ISO references that the table does not list:

- **GOV-1, Clause 5.1.** Clause 5.1 is about leadership and commitment. ENISA lists the neighbouring Clause 5.2 and A.5.4.

The articles of Ministerial Decision 1689/2025 also come from the table, except Article 4 for GOV-1
and SUP-5. That article lists the duties of top management and was read in the Decision itself.

## Annex A controls

The NIS2 column follows from the ENISA table. A control without an article is not necessarily
irrelevant to NIS2. The table simply does not mention it. Short descriptions were written for this
project and are not the text of the standard.

| Control | Short description | NIS2 | Questions |
| --- | --- | --- | --- |
| A.5.1 | Security policies | Art. 21(2)(a) | GOV-2 |
| A.5.2 | Security roles and responsibilities | Art. 21(2)(a) | GOV-3 |
| A.5.3 | Separation of conflicting duties | Art. 21(2)(a), Art. 21(2)(i) | - |
| A.5.4 | Duties of management | Art. 21(2)(a) | GOV-1 |
| A.5.5 | Contact with authorities | - | SUP-3 |
| A.5.6 | Contact with security communities | - | - |
| A.5.7 | Threat intelligence | Art. 21(2)(a) | - |
| A.5.8 | Security in projects | - | - |
| A.5.9 | Inventory of information and assets | Art. 21(2)(i) | RSK-1 |
| A.5.10 | Acceptable use of information and assets | Art. 21(2)(i) | - |
| A.5.11 | Return of assets | Art. 21(2)(i) | - |
| A.5.12 | Classification of information | Art. 21(2)(i) | - |
| A.5.13 | Labelling of information | Art. 21(2)(i) | - |
| A.5.14 | Transfer of information | Art. 21(2)(i) | - |
| A.5.15 | Access control rules | Art. 21(2)(i) | ACC-2 |
| A.5.16 | Identity management | Art. 21(2)(i) | ACC-3 |
| A.5.17 | Passwords and other login secrets | Art. 21(2)(i) | - |
| A.5.18 | Access rights | Art. 21(2)(i) | ACC-3 |
| A.5.19 | Security in supplier relationships | Art. 21(2)(a), Art. 21(2)(d) | SUP-1 |
| A.5.20 | Security in supplier agreements | Art. 21(2)(a), Art. 21(2)(d) | SUP-2 |
| A.5.21 | Security in the ICT supply chain | Art. 21(2)(a), Art. 21(2)(d), Art. 21(2)(e) | SUP-1 |
| A.5.22 | Monitoring and changes of supplier services | Art. 21(2)(d) | - |
| A.5.23 | Use of cloud services | Art. 21(2)(e) | - |
| A.5.24 | Planning for incidents | Art. 21(2)(b) | INC-1 |
| A.5.25 | Assessing security events | Art. 21(2)(b) | - |
| A.5.26 | Incident response | Art. 21(2)(b), Art. 21(2)(c) | INC-1 |
| A.5.27 | Learning from incidents | Art. 21(2)(b) | - |
| A.5.28 | Collecting evidence | Art. 21(2)(b), Art. 21(2)(i) | - |
| A.5.29 | Security during disruption | Art. 21(2)(c) | INC-4 |
| A.5.30 | ICT readiness for business continuity | Art. 21(2)(c) | INC-4 |
| A.5.31 | Legal and contractual requirements | Art. 21(2)(a), Art. 21(2)(h) | SUP-3 |
| A.5.32 | Intellectual property rights | Art. 21(2)(e) | - |
| A.5.33 | Protection of records | - | - |
| A.5.34 | Privacy and personal data | - | - |
| A.5.35 | Independent review of security | Art. 21(2)(a) | SUP-4 |
| A.5.36 | Following internal policies and standards | Art. 21(2)(a) | - |
| A.5.37 | Documented operating procedures | - | - |
| A.6.1 | Background checks | Art. 21(2)(i) | - |
| A.6.2 | Security in employment contracts | Art. 21(2)(i) | - |
| A.6.3 | Awareness and training | Art. 21(2)(g), Art. 21(2)(i) | GOV-4 |
| A.6.4 | Disciplinary process | Art. 21(2)(i) | - |
| A.6.5 | Duties after leaving or changing role | Art. 21(2)(i) | ACC-3 |
| A.6.6 | Confidentiality agreements | - | - |
| A.6.7 | Remote working | - | - |
| A.6.8 | Reporting security events | Art. 21(2)(b) | - |
| A.7.1 | Physical security perimeters | Art. 21(2)(i) | ACC-5 |
| A.7.2 | Physical entry | Art. 21(2)(i) | ACC-5 |
| A.7.3 | Secure offices and rooms | Art. 21(2)(e) | - |
| A.7.4 | Monitoring of premises | Art. 21(2)(i) | - |
| A.7.5 | Physical and environmental threats | Art. 21(2)(e) | ACC-5 |
| A.7.6 | Working in secure areas | - | - |
| A.7.7 | Clear desk and clear screen | Art. 21(2)(i) | - |
| A.7.8 | Placement of equipment | - | - |
| A.7.9 | Assets used off-site | - | - |
| A.7.10 | Storage media | Art. 21(2)(i) | - |
| A.7.11 | Power and other utilities | Art. 21(2)(c) | ACC-5 |
| A.7.12 | Cabling | - | - |
| A.7.13 | Equipment maintenance | Art. 21(2)(e) | - |
| A.7.14 | Secure disposal or re-use of equipment | - | - |
| A.8.1 | User devices | - | - |
| A.8.2 | Privileged access | Art. 21(2)(i) | ACC-2 |
| A.8.3 | Restricting access to information | Art. 21(2)(i) | - |
| A.8.4 | Access to source code | - | - |
| A.8.5 | Secure authentication | Art. 21(2)(j) | ACC-1 |
| A.8.6 | Capacity management | - | - |
| A.8.7 | Protection against malware | Art. 21(2)(e), Art. 21(2)(g) | - |
| A.8.8 | Technical vulnerabilities | Art. 21(2)(e) | RSK-4 |
| A.8.9 | Secure configuration | Art. 21(2)(e) | - |
| A.8.10 | Deletion of information | - | - |
| A.8.11 | Data masking | - | - |
| A.8.12 | Preventing data leaks | - | - |
| A.8.13 | Backups | Art. 21(2)(c) | INC-3 |
| A.8.14 | Redundant systems | Art. 21(2)(c) | - |
| A.8.15 | Logging | Art. 21(2)(b) | INC-2 |
| A.8.16 | Monitoring | Art. 21(2)(b), Art. 21(2)(e) | INC-2 |
| A.8.17 | Clock synchronisation | Art. 21(2)(b) | - |
| A.8.18 | Powerful system utilities | Art. 21(2)(i) | - |
| A.8.19 | Installing software on live systems | - | - |
| A.8.20 | Network security | Art. 21(2)(e) | - |
| A.8.21 | Security of network services | Art. 21(2)(i) | - |
| A.8.22 | Network segmentation | Art. 21(2)(e) | - |
| A.8.23 | Web filtering | - | - |
| A.8.24 | Use of cryptography | Art. 21(2)(h), Art. 21(2)(i) | ACC-4 |
| A.8.25 | Secure development process | Art. 21(2)(e) | - |
| A.8.26 | Security requirements for applications | - | - |
| A.8.27 | Secure architecture and design | - | - |
| A.8.28 | Secure coding | - | - |
| A.8.29 | Security testing of new software | Art. 21(2)(e) | - |
| A.8.30 | Outsourced development | Art. 21(2)(d) | - |
| A.8.31 | Separate development, test and live systems | Art. 21(2)(e) | - |
| A.8.32 | Change management | Art. 21(2)(e) | - |
| A.8.33 | Test data | Art. 21(2)(e) | - |
| A.8.34 | Protecting systems during audits | Art. 21(2)(a), Art. 21(2)(e) | - |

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
