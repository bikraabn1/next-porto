import nodemailer from 'nodemailer'

export const runtime = 'nodejs'
export const maxDuration = 30

function reply(status: number, error: string) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const url = new URL(request.url)
  if (request.headers.get('origin') !== url.origin) return reply(403, 'Please send your message from this website.')
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415, 'Please send a JSON request.')

  let input: unknown
  try {
    const reader = request.body?.getReader()
    if (!reader) return reply(400, 'Please fill in the contact form.')
    const decoder = new TextDecoder()
    let bytes = 0
    let text = ''
    try {
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        bytes += value.byteLength
        if (bytes > 16 * 1024) {
          await reader.cancel()
          return reply(413, 'Your message is too long. Please shorten it and try again.')
        }
        text += decoder.decode(value, { stream: true })
      }
      input = JSON.parse(text + decoder.decode())
    } finally {
      reader.releaseLock()
    }
  } catch {
    return reply(400, 'Please fill in the contact form and try again.')
  }

  if (!input || typeof input !== 'object' || Array.isArray(input)) return reply(400, 'Please fill in the contact form.')
  const fields = input as Record<string, unknown>
  const name = typeof fields.name === 'string' ? fields.name.trim() : ''
  const email = typeof fields.email === 'string' ? fields.email.trim() : ''
  const message = typeof fields.message === 'string' ? fields.message.trim() : ''
  const token = typeof fields.turnstileToken === 'string' ? fields.turnstileToken : ''
  if (!name || name.length > 100 || /[\r\n]/.test(name) || !email || email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || !message || message.length > 5000) {
    return reply(400, 'Check your name, email address, and message, then try again.')
  }
  if (!token || token.length > 2048) return reply(403, 'Please complete the verification and try again.')

  const user = process.env.GMAIL_USER
  const password = process.env.GMAIL_APP_PASSWORD
  const recipient = process.env.CONTACT_TO_EMAIL
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!user || !password || !recipient || !secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return reply(503, 'The contact form is unavailable. Please email bikraabn@gmail.com directly.')

  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    })
    if (!verification.ok) return reply(502, 'Verification is unavailable. Please try again shortly.')
    const result = await verification.json()
    if (result.success !== true || result.hostname !== url.hostname || result.action !== 'contact') return reply(403, 'Verification expired or failed. Please verify again.')
  } catch {
    console.error('[contact] Verification service unavailable')
    return reply(502, 'Verification is unavailable. Please try again shortly.')
  }

  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: { user, pass: password },
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 10000,
  })
  try {
    const delivery = await transport.sendMail({
      from: { name: 'Bikra Abna Portfolio', address: user },
      to: recipient,
      replyTo: { name, address: email },
      subject: 'Portfolio contact',
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      disableFileAccess: true,
      disableUrlAccess: true,
    })
    if (!delivery.accepted?.length) throw new Error('SMTP did not accept the recipient')
    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    console.error('[contact] SMTP delivery failed')
    return reply(502, 'Your message could not be confirmed. Please try again later or email bikraabn@gmail.com directly.')
  } finally {
    transport.close()
  }
}
