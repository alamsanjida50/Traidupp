import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Link, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface WelcomeFromSanjProps {
  firstName?: string
}

const WelcomeFromSanjEmail = ({ firstName }: WelcomeFromSanjProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>So glad you're here — let's talk about your brand</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={greeting}>Hi {firstName || 'there'},</Text>
        <Text style={text}>
          So glad you're here — taking your personal brand seriously is one of the
          best things you can do right now. It's how you control the narrative your
          clients have about you before you even get on a call.
        </Text>
        <Text style={text}>
          While I'm building the easiest way to stay consistent, your voice is exactly
          what I need to get it right. I'd love to hear about your purpose, your
          channels, and who you're really speaking to.
        </Text>
        <Text style={text}>
          Would 20 mins work? Here's my link:{' '}
          <Link href="https://calendly.com/alamsanj/30min" style={link}>
            calendly.com/alamsanj/30min
          </Link>
        </Text>
        <Text style={text}>Looking forward to it.</Text>
        <Text style={signoff}>— Sanj</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeFromSanjEmail,
  subject: (d: Record<string, any>) =>
    d?.firstName ? `${d.firstName}, so glad you're here` : `So glad you're here`,
  displayName: 'Welcome from Sanj',
  previewData: { firstName: 'Jane' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Instrument Sans', Arial, sans-serif" }
const container = { padding: '32px 28px', maxWidth: '560px' }
const greeting = { fontSize: '16px', color: '#1C1A17', margin: '0 0 18px', lineHeight: '1.5' }
const text = { fontSize: '15px', color: '#1C1A17', lineHeight: '1.7', margin: '0 0 18px' }
const link = { color: '#E8453C', textDecoration: 'underline' }
const signoff = { fontSize: '15px', color: '#1C1A17', margin: '24px 0 0', lineHeight: '1.5' }
