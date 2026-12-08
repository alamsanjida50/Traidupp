import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const SPREADSHEET_ID = '1YXoIoH2Zwj5HK4kC67BwOHHUxLpa9YtkkhLCILAq1_8'
const SHEET_RANGE = 'Sheet1!A:E'
const GATEWAY_URL = 'https://connector-gateway.lovable.dev/google_sheets/v4'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')
  const GOOGLE_SHEETS_API_KEY = Deno.env.get('GOOGLE_SHEETS_API_KEY')

  if (!LOVABLE_API_KEY || !GOOGLE_SHEETS_API_KEY) {
    console.error('Missing connector env vars', {
      hasLovable: !!LOVABLE_API_KEY,
      hasSheets: !!GOOGLE_SHEETS_API_KEY,
    })
    return new Response(
      JSON.stringify({ error: 'Google Sheets connector not configured' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }

  let firstName = ''
  let email = ''
  let slug = ''
  let submittedAt = new Date().toISOString()
  try {
    const body = await req.json()
    firstName = String(body.firstName ?? '').trim()
    email = String(body.email ?? '').trim()
    slug = String(body.slug ?? '').trim()
    if (body.submittedAt) submittedAt = String(body.submittedAt)
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!firstName || !email) {
    return new Response(JSON.stringify({ error: 'firstName and email required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const url = `${GATEWAY_URL}/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_RANGE}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${LOVABLE_API_KEY}`,
      'X-Connection-Api-Key': GOOGLE_SHEETS_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: [[submittedAt, firstName, email, slug, 'website']],
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    console.error('Sheets append failed', { status: res.status, body: text })
    return new Response(
      JSON.stringify({ error: 'Sheets append failed', status: res.status, detail: text }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
