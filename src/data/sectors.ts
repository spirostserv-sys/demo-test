import type { CompanySize, Financials, Sector, SpecialCase } from '../types'

export interface SectorInfo {
  label: string
  /** Annex and point of Directive (EU) 2022/2555, or null when the activity is not listed. */
  annex: 'I' | 'II' | null
  point?: number
  /** What the entry includes, in short. The Annex itself has the binding definitions. */
  covers: string
  /** Financial entities follow DORA instead of the NIS2 rules on risk management and reporting. */
  dora?: boolean
}

/** Public administration (Annex I, point 10) is left out: this tool is for companies. */
export const SECTORS: Record<Sector, SectorInfo> = {
  energy: {
    label: 'Energy',
    annex: 'I',
    point: 1,
    covers: 'Electricity, district heating and cooling, oil, gas and hydrogen.',
  },
  transport: {
    label: 'Transport: air, rail, shipping, road traffic control',
    annex: 'I',
    point: 2,
    covers:
      'Air carriers, airports, railways, passenger and freight shipping, ports, road authorities and intelligent transport systems. Road haulage is not listed.',
  },
  banking: {
    label: 'Banking',
    annex: 'I',
    point: 3,
    covers: 'Credit institutions.',
    dora: true,
  },
  markets: {
    label: 'Financial market infrastructure',
    annex: 'I',
    point: 4,
    covers: 'Operators of trading venues and central counterparties.',
    dora: true,
  },
  healthcare: {
    label: 'Healthcare and medicines',
    annex: 'I',
    point: 5,
    covers:
      'Healthcare providers, EU reference laboratories, medicines research and manufacturing, and medical devices that are critical in a health emergency.',
  },
  'drinking-water': {
    label: 'Drinking water',
    annex: 'I',
    point: 6,
    covers: 'Suppliers and distributors, unless this is a non-essential part of the business.',
  },
  'waste-water': {
    label: 'Waste water',
    annex: 'I',
    point: 7,
    covers:
      'Collection, disposal and treatment, unless this is a non-essential part of the business.',
  },
  digital: {
    label: 'Cloud, SaaS, data centres and digital infrastructure',
    annex: 'I',
    point: 8,
    covers:
      'Cloud services including SaaS, data centres, content delivery networks, internet exchanges, DNS, domain registries, trust services and telecoms.',
  },
  'it-services': {
    label: 'Managed IT or security services for businesses',
    annex: 'I',
    point: 9,
    covers: 'Managed service providers and managed security service providers.',
  },
  space: {
    label: 'Space',
    annex: 'I',
    point: 11,
    covers: 'Operators of ground-based infrastructure that supports space-based services.',
  },
  courier: {
    label: 'Postal and courier services',
    annex: 'II',
    point: 1,
    covers: 'Postal service providers, including courier services.',
  },
  waste: {
    label: 'Waste management',
    annex: 'II',
    point: 2,
    covers: 'Waste management companies, if this is their principal economic activity.',
  },
  chemicals: {
    label: 'Chemicals',
    annex: 'II',
    point: 3,
    covers: 'Manufacture, production and distribution of chemicals.',
  },
  food: {
    label: 'Food production and wholesale',
    annex: 'II',
    point: 4,
    covers:
      'Wholesale distribution and industrial production and processing. Restaurants and food shops are not listed.',
  },
  manufacturing: {
    label: 'Manufacturing of listed products',
    annex: 'II',
    point: 5,
    covers:
      'Medical devices, computers, electronics and optics, electrical equipment, machinery, motor vehicles and other transport equipment. Other products are not listed.',
  },
  platforms: {
    label: 'Online marketplaces, search engines, social networks',
    annex: 'II',
    point: 6,
    covers: 'Providers of these platforms. A shop that sells its own products is not a marketplace.',
  },
  research: {
    label: 'Research organisations',
    annex: 'II',
    point: 7,
    covers: 'Applied research or experimental development for commercial use. Not education.',
  },
  logistics: {
    label: 'Road haulage, warehousing and general logistics',
    annex: null,
    covers:
      'Not listed in NIS2 as such. If you also deliver parcels, or carry goods by sea, air or rail, choose that sector instead.',
  },
  software: {
    label: 'Custom software and IT projects',
    annex: null,
    covers:
      'Not listed in NIS2 as such. If you host software for customers choose cloud, and if you run their IT choose managed services.',
  },
  'other-finance': {
    label: 'Insurance, payments and other finance',
    annex: null,
    covers:
      'Not listed in NIS2. Most financial entities follow DORA, Regulation (EU) 2022/2554, instead.',
  },
  other: {
    label: 'Another sector',
    annex: null,
    covers: 'For example retail, hospitality, construction or professional services.',
  },
}

export const SECTOR_GROUPS: { label: string; annex: SectorInfo['annex'] }[] = [
  { label: 'High criticality (NIS2 Annex I)', annex: 'I' },
  { label: 'Other critical sectors (NIS2 Annex II)', annex: 'II' },
  { label: 'Not listed in NIS2', annex: null },
]

/** Headcount bands of the EU SME definition (Recommendation 2003/361/EC, Annex, Art. 2). */
export const COMPANY_SIZES: Record<CompanySize, { label: string; staff: string }> = {
  micro: { label: 'Micro', staff: 'Under 10 people' },
  small: { label: 'Small', staff: '10 to 49 people' },
  medium: { label: 'Medium', staff: '50 to 249 people' },
  large: { label: 'Large', staff: '250 or more people' },
}

/**
 * Financial ceilings of the same definition. A company stays in the lower class while either
 * figure is within the ceiling, so it moves up only when both are exceeded.
 */
export const FINANCIALS: Record<Financials, string> = {
  unknown: 'Not sure, use headcount only',
  small: 'Turnover or balance sheet total is €10 million or less',
  medium: 'Both are above €10 million',
  large: 'Turnover above €50 million and balance sheet above €43 million',
}

export const SPECIAL_CASES: Record<SpecialCase, string> = {
  qualified:
    'Qualified trust service provider, top-level domain registry or DNS service provider',
  trust: 'Trust service provider, not qualified (for example electronic signatures)',
  telecom: 'Provider of public telecom networks or services, such as internet access',
  cer: 'Officially identified as a critical entity under Directive (EU) 2022/2557',
  unique:
    'Only provider of an essential service in the country, or a disruption could seriously affect public safety, security, health or other critical sectors',
}
