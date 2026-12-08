/**
 * Emails a paid workshop booking to the organiser (traidupp@gmail.com) via the
 * Gmail connector. Invoked server-side from the Stripe webhook once payment is
 * confirmed, so it only ever fires for real bookings.
 */
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/google_mail/gmail/v1'
const FROM = 'Traidupp Workshops <traidupp@gmail.com>'
const TO = 'traidupp@gmail.com'

function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function esc(s: string) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
}

function buildRaw(rows: [string, string][], subject: string, workshopTitle: string, replyTo: string): string {
  const text = [
    subject,
    '',
    workshopTitle,
    '',
    ...rows.map(([k, v]) => `${(k + ':').padEnd(22)}${v}`),
    '',
    '— Sent automatically after a confirmed Stripe payment',
  ].join('\r\n')

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#1a1a1a;background:#fff;padding:24px">
    <h2 style="margin:0 0 8px;font-family:Georgia,serif">New paid workshop booking</h2>
    <p style="margin:0 0 16px;color:#555">${esc(workshopTitle)}</p>
    <table cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-size:14px">
      ${rows.map(([k, v]) => `<tr><td style="color:#888;padding-right:16px;vertical-align:top;white-space:nowrap"><strong>${esc(k)}</strong></td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}
    </table>
  </body></html>`

  const boundary = `bnd_${Math.random().toString(36).slice(2)}`
  const headers = [
    `From: ${FROM}`,
    `To: ${TO}`,
    replyTo ? `Reply-To: ${replyTo}` : '',
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ].filter(Boolean).join('\r\n')

  const body = [
    `--${boundary}`,
    `Content-Type: text/plain; charset="UTF-8"`,
    ``,
    text,
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset="UTF-8"`,
    ``,
    html,
    ``,
    `--${boundary}--`,
    ``,
  ].join('\r\n')

  return `${headers}\r\n\r\n${body}`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')
  const GOOGLE_MAIL_API_KEY = Deno.env.get('GOOGLE_MAIL_API_KEY')
  if (!LOVABLE_API_KEY || !GOOGLE_MAIL_API_KEY) {
    return new Response(JSON.stringify({ error: 'Gmail connector not configured' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // deno-lint-ignore no-explicit-any
  let body: any
  try { body = await req.json() } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const s = (v: unknown, max = 500) => String(v ?? '').trim().slice(0, max)
  const workshopTitle = s(body.workshopTitle) || 'Workshop booking'
  const email = s(body.email, 320)
  const rowsIn = Array.isArray(body.rows) ? body.rows : []
  const rows: [string, string][] = rowsIn
    .filter((r: unknown) => Array.isArray(r) && r.length === 2)
    .map((r: [unknown, unknown]) => [s(r[0], 60), s(r[1], 2000)] as [string, string])

  if (!rows.length) {
    return new Response(JSON.stringify({ error: 'rows required' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const subject = s(body.subject) || `New paid booking — ${workshopTitle}`
  const raw = b64url(buildRaw(rows, subject, workshopTitle, email))

  const res = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${LOVABLE_API_KEY}`,
      'X-Connection-Api-Key': GOOGLE_MAIL_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  })

  if (!res.ok) {
    const detail = await res.text()
    console.error('Gmail send failed', { status: res.status, detail })
    return new Response(JSON.stringify({ error: 'Gmail send failed', status: res.status, detail }), {
      status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const data = await res.json().catch(() => ({}))
  return new Response(JSON.stringify({ success: true, id: data?.id ?? null }), {
    status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
