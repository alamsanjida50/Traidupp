import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Traidupp'

interface Props {
  fullName?: string
  workshopName?: string
  workshopDate?: string
  workshopLocation?: string
  amountFormatted?: string
  sessionId?: string
}

const Email = ({
  fullName,
  workshopName = 'AI Chief of Staff Workshop',
  workshopDate = 'Saturday, July 11th, 2026',
  workshopLocation = 'Geneva, Switzerland',
  amountFormatted,
  sessionId,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your seat is confirmed — {workshopName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Your seat is confirmed.</Heading>
        <Text style={text}>
          {fullName ? `Hi ${fullName},` : 'Hi,'}
        </Text>
        <Text style={text}>
          Thank you for booking the <strong>{workshopName}</strong>. Your payment has been
          received and your place is reserved.
        </Text>
        <Section style={card}>
          <Text style={row}><strong style={label}>Workshop:</strong> {workshopName}</Text>
          <Text style={row}><strong style={label}>Date:</strong> {workshopDate}</Text>
          <Text style={row}><strong style={label}>Location:</strong> {workshopLocation}</Text>
          {amountFormatted ? <Text style={row}><strong style={label}>Amount paid:</strong> {amountFormatted} (VAT incl.)</Text> : null}
          {sessionId ? <Text style={row}><strong style={label}>Reference:</strong> {sessionId}</Text> : null}
        </Section>
        <Text style={text}>
          We'll be in touch closer to the date with the venue address, schedule, and a short
          pre-workshop questionnaire so we can tailor the day to your workflows.
        </Text>
        <Text style={text}>
          A separate VAT receipt from our payment provider will arrive in your inbox shortly.
        </Text>
        <Text style={text}>
          If you need to update any details, just reply to this email.
        </Text>
        <Text style={footer}>— {SITE_NAME}</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Your seat is confirmed — AI Chief of Staff Workshop',
  displayName: 'Workshop booking confirmation',
  previewData: {
    fullName: 'Jane',
    workshopName: 'AI Chief of Staff Workshop',
    workshopDate: 'Saturday, July 11th, 2026',
    workshopLocation: 'Geneva, Switzerland',
    amountFormatted: 'CHF 800.00',
    sessionId: 'cs_test_example',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Instrument Sans', Arial, sans-serif" }
const container = { padding: '32px 28px', maxWidth: '560px' }
const h1 = { fontSize: '26px', fontWeight: 600, color: '#1C1A17', margin: '0 0 20px', fontFamily: "'DM Serif Display', Georgia, serif" }
const text = { fontSize: '15px', color: '#3a3733', lineHeight: '1.6', margin: '0 0 16px' }
const card = { background: '#F5F0E8', padding: '20px 22px', border: '1px solid #DDD9D1', margin: '0 0 24px' }
const row = { fontSize: '14px', color: '#1C1A17', margin: '0 0 8px', lineHeight: '1.5' }
const label = { color: '#6B6760', fontWeight: 500, marginRight: '6px' }
const footer = { fontSize: '12px', color: '#9E9183', margin: '28px 0 0' }
