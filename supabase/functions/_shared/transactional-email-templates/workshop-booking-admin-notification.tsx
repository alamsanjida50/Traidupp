import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  fullName?: string
  email?: string
  phone?: string
  jobTitle?: string
  industry?: string
  companyName?: string
  vatNumber?: string
  billingAddress?: string
  currentAiTools?: string
  workflowsToImprove?: string
  biggestFrustration?: string
  dietaryRequirements?: string
  referralSource?: string
  amountFormatted?: string
  environment?: string
  sessionId?: string
}

const Email = (p: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New paid booking — {p.fullName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New paid workshop booking</Heading>
        <Text style={text}>
          A payment was just confirmed for the AI Chief of Staff workshop.
          {p.environment === 'sandbox' ? ' (TEST MODE)' : ''}
        </Text>
        <Section style={card}>
          <Text style={row}><strong style={label}>Amount paid:</strong> {p.amountFormatted || '—'}</Text>
          <Text style={row}><strong style={label}>Environment:</strong> {p.environment || '—'}</Text>
          <Text style={row}><strong style={label}>Stripe session:</strong> {p.sessionId || '—'}</Text>
        </Section>
        <Heading style={h2}>Participant</Heading>
        <Section style={card}>
          <Text style={row}><strong style={label}>Full name:</strong> {p.fullName || '—'}</Text>
          <Text style={row}><strong style={label}>Email:</strong> {p.email || '—'}</Text>
          <Text style={row}><strong style={label}>Phone:</strong> {p.phone || '—'}</Text>
          <Text style={row}><strong style={label}>Job title:</strong> {p.jobTitle || '—'}</Text>
          <Text style={row}><strong style={label}>Industry:</strong> {p.industry || '—'}</Text>
          <Text style={row}><strong style={label}>Current AI tools:</strong> {p.currentAiTools || '—'}</Text>
          <Text style={row}><strong style={label}>Workflows to improve:</strong> {p.workflowsToImprove || '—'}</Text>
          <Text style={row}><strong style={label}>Biggest frustration:</strong> {p.biggestFrustration || '—'}</Text>
          <Text style={row}><strong style={label}>Dietary:</strong> {p.dietaryRequirements || '—'}</Text>
          <Text style={row}><strong style={label}>Heard via:</strong> {p.referralSource || '—'}</Text>
        </Section>
        <Heading style={h2}>Billing</Heading>
        <Section style={card}>
          <Text style={row}><strong style={label}>Company:</strong> {p.companyName || '—'}</Text>
          <Text style={row}><strong style={label}>VAT number:</strong> {p.vatNumber || '—'}</Text>
          <Text style={row}><strong style={label}>Address:</strong> {p.billingAddress || '—'}</Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) =>
    `New paid booking — ${d?.fullName ?? 'workshop'}${d?.environment === 'sandbox' ? ' [TEST]' : ''}`,
  to: 'traidupp@gmail.com',
  displayName: 'Workshop booking — admin notification',
  previewData: {
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+41 79 000 0000',
    jobTitle: 'Head of Operations',
    industry: 'Financial Services',
    companyName: 'Acme SA',
    vatNumber: 'CHE-123.456.789',
    billingAddress: 'Rue du Rhône 1, 1204 Geneva, Switzerland',
    workflowsToImprove: 'Weekly investor updates',
    amountFormatted: 'CHF 800.00',
    environment: 'sandbox',
    sessionId: 'cs_test_example',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Instrument Sans', Arial, sans-serif" }
const container = { padding: '32px 28px', maxWidth: '600px' }
const h1 = { fontSize: '24px', fontWeight: 600, color: '#1C1A17', margin: '0 0 16px', fontFamily: "'DM Serif Display', Georgia, serif" }
const h2 = { fontSize: '16px', fontWeight: 600, color: '#1C1A17', margin: '24px 0 10px' }
const text = { fontSize: '15px', color: '#3a3733', lineHeight: '1.6', margin: '0 0 16px' }
const card = { background: '#F5F0E8', padding: '20px 22px', border: '1px solid #DDD9D1', margin: '0 0 12px' }
const row = { fontSize: '14px', color: '#1C1A17', margin: '0 0 8px', lineHeight: '1.5' }
const label = { color: '#6B6760', fontWeight: 500, marginRight: '6px' }
