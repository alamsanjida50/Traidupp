import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

// Public waitlist form: notifies the site owner (fixed recipient defined by the
// template) about a new signup. Only sends for a signup row that actually exists.
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)
const TEMPLATE = 'waitlist-notification'
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

async function logEmail(row: Record<string, unknown>) {
  const { error } = await supabase.from('email_send_log').insert(row)
  if (error) console.error('email_send_log write failed', { code: error.code, message: error.message })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  let body: any
  try { body = await req.json() } catch { return json({ error: 'Invalid JSON' }, 400) }
  const slug = String(body?.slug ?? '').slice(0, 200)
  const email = String(body?.email ?? '').trim().toLowerCase().slice(0, 320)
  if (!slug || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Invalid input' }, 400)

  // Verify the signup exists and is recent (rate-limit / anti-abuse).
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString()
  const { data: row, error } = await supabase
    .from('waitlist_signups')
    .select('id, first_name, email, slug, created_at')
    .eq('slug', slug)
    .ilike('email', email)
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) return json({ error: 'Lookup failed' }, 500)
  if (!row) return json({ error: 'Signup not found' }, 404)

  const base = { message_id: null, template_name: TEMPLATE, recipient_email: 'traidupp@gmail.com' }
  try {
    const result = await sendTemplateEmail(TEMPLATE, 'traidupp@gmail.com', {
      idempotencyKey: `waitlist-${row.id}`,
      templateData: { firstName: row.first_name, email: row.email, slug: row.slug, submittedAt: row.created_at },
    })
    await logEmail({ ...base, status: result.sent ? 'sent' : 'suppressed' })
    return json({ success: result.sent })
  } catch (e) {
    console.error('waitlist notification failed', e)
    await logEmail({ ...base, status: 'failed', error_message: String((e as Error)?.message ?? e).slice(0, 1000) })
    return json({ error: 'Send failed' }, 500)
  }
})
