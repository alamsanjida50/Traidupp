import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

// Public workshop interest form: always emails the fixed owner inbox, never the submitter.
const GATEWAY_URL = 'https://connector-gateway.lovable.dev/google_mail/gmail/v1'
const FROM = 'Traidupp Workshops <traidupp@gmail.com>'
const TO = 'traidupp@gmail.com'

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const esc = (s: string) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const clean = (s: string) => s.replace(/[\r\n]+/g, ' ')

function buildRaw(name: string, email: string, fields: [string, string][]): string {
  const subject = `Workshop interest: ${clean(name)}`
  const text = ['New workshop interest', '', ...fields.map(([k, v]) => `${k}: ${v}`)].join('\r\n')
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#1a1a1a;padding:24px">
    <h2 style="margin:0 0 16px;font-family:Georgia,serif">New workshop interest</h2>
    <table cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-size:14px">
      ${fields.map(([k, v]) => `<tr><td style="color:#888;padding-right:16px;vertical-align:top"><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`).join('')}
    </table></body></html>`
  const boundary = `bnd_${Math.random().toString(36).slice(2)}`
  const headers = [
    `From: ${FROM}`, `To: ${TO}`, `Reply-To: ${clean(email)}`, `Subject: ${subject}`,
    `MIME-Version: 1.0`, `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ].join('\r\n')
  const body = [
    `--${boundary}`, `Content-Type: text/plain; charset="UTF-8"`, ``, text, ``,
    `--${boundary}`, `Content-Type: text/html; charset="UTF-8"`, ``, html, ``, `--${boundary}--`, ``,
  ].join('\r\n')
  return `${headers}\r\n\r\n${body}`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')
  const GOOGLE_MAIL_API_KEY = Deno.env.get('GOOGLE_MAIL_API_KEY')
  if (!LOVABLE_API_KEY || !GOOGLE_MAIL_API_KEY) return json({ error: 'Gmail connector not configured' }, 500)

  let body: any
  try { body = await req.json() } catch { return json({ error: 'Invalid JSON' }, 400) }
  if (body?.website) return json({ success: true })

  const name = String(body?.name ?? '').trim().slice(0, 200)
  const email = String(body?.email ?? '').trim().slice(0, 320)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'name and valid email required' }, 400)
  const raw = Array.isArray(body?.fields) ? body.fields.slice(0, 30) : []
  const fields: [string, string][] = raw.map((f: any) => [String(f?.[0] ?? '').slice(0, 80), String(f?.[1] ?? '').slice(0, 2000)])

  const res = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'X-Connection-Api-Key': GOOGLE_MAIL_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: b64url(buildRaw(name, email, fields)) }),
  })
  if (!res.ok) {
    console.error('Gmail send failed', { status: res.status, detail: await res.text() })
    return json({ error: 'Gmail send failed' }, 502)
  }
  return json({ success: true })
})
