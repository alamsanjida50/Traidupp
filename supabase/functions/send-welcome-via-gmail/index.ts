import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/google_mail/gmail/v1'
const FROM = 'Sanjida <traidupp@gmail.com>'

function b64url(s: string): string {
  // UTF-8 safe base64url
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function buildRaw(to: string, firstName: string): string {
  const subject = firstName ? `${firstName}, so glad you're here` : `So glad you're here`
  const text = [
    `Hi ${firstName || 'there'},`,
    ``,
    `So glad you're here — taking your personal brand seriously is one of the best things you can do right now. It's how you control the narrative your clients have about you before you even get on a call.`,
    ``,
    `While I'm building the easiest way to stay consistent, your voice is exactly what I need to get it right. I'd love to hear about your purpose, your channels, and who you're really speaking to.`,
    ``,
    `Would 20 mins work? Here's my link: https://calendly.com/alamsanj/30min`,
    ``,
    `Looking forward to it.`,
    ``,
    `— Sanj`,
  ].join('\r\n')

  const headers = [
    `From: ${FROM}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset="UTF-8"`,
    `Content-Transfer-Encoding: 7bit`,
  ].join('\r\n')

  return `${headers}\r\n\r\n${text}`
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

  let to = ''
  let firstName = ''
  try {
    const body = await req.json()
    to = String(body.email ?? body.recipientEmail ?? '').trim()
    firstName = String(body.firstName ?? '').trim()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
  if (!to) {
    return new Response(JSON.stringify({ error: 'email required' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const raw = b64url(buildRaw(to, firstName))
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
    return new Response(
      JSON.stringify({ error: 'Gmail send failed', status: res.status, detail }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }

  const data = await res.json().catch(() => ({}))
  return new Response(JSON.stringify({ success: true, id: data?.id ?? null }), {
    status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
