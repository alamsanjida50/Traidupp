import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Traidupp'

interface WaitlistNotificationProps {
  firstName?: string
  email?: string
  slug?: string
  submittedAt?: string
}

const WaitlistNotificationEmail = ({
  firstName,
  email,
  slug,
  submittedAt,
}: WaitlistNotificationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New waitlist signup{firstName ? ` from ${firstName}` : ''}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New waitlist signup</Heading>
        <Text style={text}>
          Someone just joined the waitlist on {SITE_NAME}.
        </Text>
        <Section style={card}>
          <Text style={row}><strong style={label}>First name:</strong> {firstName || '—'}</Text>
          <Text style={row}><strong style={label}>Email:</strong> {email || '—'}</Text>
          {slug ? <Text style={row}><strong style={label}>Playbook:</strong> {slug}</Text> : null}
          {submittedAt ? <Text style={row}><strong style={label}>Submitted:</strong> {submittedAt}</Text> : null}
        </Section>
        <Text style={footer}>— {SITE_NAME}</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WaitlistNotificationEmail,
  subject: (d: Record<string, any>) =>
    `New waitlist signup${d?.firstName ? `: ${d.firstName}` : ''}`,
  to: 'traidupp@gmail.com',
  displayName: 'Waitlist signup notification',
  previewData: {
    firstName: 'Jane',
    email: 'jane@example.com',
    slug: 'founder-brand',
    submittedAt: new Date().toISOString(),
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Instrument Sans', Arial, sans-serif" }
const container = { padding: '32px 28px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: 600, color: '#1C1A17', margin: '0 0 16px', fontFamily: "'DM Serif Display', Georgia, serif" }
const text = { fontSize: '15px', color: '#3a3733', lineHeight: '1.6', margin: '0 0 20px' }
const card = { background: '#F5F0E8', padding: '20px 22px', border: '1px solid #DDD9D1', margin: '0 0 24px' }
const row = { fontSize: '14px', color: '#1C1A17', margin: '0 0 8px', lineHeight: '1.5' }
const label = { color: '#6B6760', fontWeight: 500, marginRight: '6px' }
const footer = { fontSize: '12px', color: '#9E9183', margin: '24px 0 0' }
