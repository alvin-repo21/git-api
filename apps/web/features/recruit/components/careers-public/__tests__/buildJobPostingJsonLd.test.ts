/**
 * PE-263 — Unit tests: JSON-LD JobPosting builder.
 *
 * Covers the shape that Google's Rich Results test checks for:
 *  - core required fields (@context, @type, title, description, hiringOrganization)
 *  - employmentType mapping
 *  - jobLocation + REMOTE → jobLocationType:TELECOMMUTE
 *  - baseSalary present when min/max provided, absent otherwise
 *  - description stripped of HTML
 */
import { describe, expect, it } from 'vitest'
import type { PublicJobDetail, PublicTenantInfo } from '@payezy/contracts'

import { buildJobPostingJsonLd } from '../buildJobPostingJsonLd'

const TENANT: PublicTenantInfo = {
  tenantId: '00000000-0000-0000-0000-000000000001',
  name: 'Dev Corp Ltd',
  slug: 'dev-corp',
}

function makeJob(overrides: Partial<PublicJobDetail> = {}): PublicJobDetail {
  return {
    id: 'fca7da13-c985-492b-83a1-052fd40174c4',
    title: 'DevOps Engineer',
    location: 'Manchester, UK',
    jobType: 'FULL_TIME',
    workModel: 'HYBRID',
    experienceLevel: 'SENIOR',
    salaryMin: '60000',
    salaryMax: '80000',
    salaryCurrency: 'GBP',
    salaryPeriod: 'ANNUAL',
    publishedAt: '2026-05-01T00:00:00.000Z',
    closingDate: '2026-05-15T23:59:59.000Z',
    description: '<p>We need a DevOps engineer.</p>',
    requirements: null,
    benefits: null,
    equalOpportunityStatement: null,
    requireCoverLetter: false,
    rightToWorkCheck: true,
    gdprConsent: true,
    ...overrides,
  }
}

describe('buildJobPostingJsonLd', () => {
  it('emits the core required fields', () => {
    const ld = buildJobPostingJsonLd(makeJob(), TENANT) as Record<string, unknown>
    expect(ld['@context']).toBe('https://schema.org')
    expect(ld['@type']).toBe('JobPosting')
    expect(ld.title).toBe('DevOps Engineer')
    expect(ld.description).toBe('We need a DevOps engineer.')
    expect(ld.hiringOrganization).toEqual({ '@type': 'Organization', name: 'Dev Corp Ltd' })
  })

  it('maps employmentType from jobType', () => {
    const ld = buildJobPostingJsonLd(makeJob({ jobType: 'PART_TIME' }), TENANT) as Record<
      string,
      unknown
    >
    expect(ld.employmentType).toBe('PART_TIME')
  })

  it('includes datePosted + validThrough when provided', () => {
    const ld = buildJobPostingJsonLd(makeJob(), TENANT) as Record<string, unknown>
    expect(ld.datePosted).toBe('2026-05-01T00:00:00.000Z')
    expect(ld.validThrough).toBe('2026-05-15T23:59:59.000Z')
  })

  it('omits validThrough when closingDate is null', () => {
    const ld = buildJobPostingJsonLd(makeJob({ closingDate: null }), TENANT) as Record<
      string,
      unknown
    >
    expect(ld.validThrough).toBeUndefined()
  })

  it('sets jobLocationType=TELECOMMUTE for remote roles', () => {
    const ld = buildJobPostingJsonLd(makeJob({ workModel: 'REMOTE' }), TENANT) as Record<
      string,
      unknown
    >
    expect(ld.jobLocationType).toBe('TELECOMMUTE')
  })

  it('omits jobLocationType for on-site / hybrid roles', () => {
    const onsite = buildJobPostingJsonLd(makeJob({ workModel: 'ON_SITE' }), TENANT) as Record<
      string,
      unknown
    >
    expect(onsite.jobLocationType).toBeUndefined()
  })

  it('includes baseSalary when both min and max are set', () => {
    const ld = buildJobPostingJsonLd(makeJob(), TENANT) as Record<string, unknown>
    expect(ld.baseSalary).toMatchObject({
      '@type': 'MonetaryAmount',
      currency: 'GBP',
      value: {
        '@type': 'QuantitativeValue',
        unitText: 'YEAR',
        minValue: 60000,
        maxValue: 80000,
      },
    })
  })

  it('omits baseSalary entirely when both min and max are null', () => {
    const ld = buildJobPostingJsonLd(
      makeJob({ salaryMin: null, salaryMax: null }),
      TENANT,
    ) as Record<string, unknown>
    expect(ld.baseSalary).toBeUndefined()
  })

  it('strips HTML and decodes common entities from the description', () => {
    const ld = buildJobPostingJsonLd(
      makeJob({ description: '<p>Hello &amp; <strong>welcome</strong>!</p>  ' }),
      TENANT,
    ) as Record<string, unknown>
    expect(ld.description).toBe('Hello & welcome !')
  })

  it('maps salaryPeriod values to schema.org unitText', () => {
    const cases = [
      ['ANNUAL', 'YEAR'],
      ['MONTHLY', 'MONTH'],
      ['DAILY', 'DAY'],
      ['HOURLY', 'HOUR'],
    ] as const
    for (const [period, expected] of cases) {
      const ld = buildJobPostingJsonLd(makeJob({ salaryPeriod: period }), TENANT) as Record<
        string,
        unknown
      >
      const base = ld.baseSalary as { value: { unitText: string } }
      expect(base.value.unitText).toBe(expected)
    }
  })
})
