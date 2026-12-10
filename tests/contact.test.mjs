import { test, beforeEach, afterEach, mock } from 'node:test'
import assert from 'node:assert/strict'
import nodemailer from 'nodemailer'
import { POST } from '../app/api/contact/route.ts'

const envKeys = ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'CONTACT_TO_EMAIL', 'TURNSTILE_SECRET_KEY', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY']
let originalEnv
let transport
let verifier
const valid = { name: 'Visitor', email: 'visitor@example.com', message: 'Can we discuss a project?', turnstileToken: 'test-token' }
function request(payload = valid, options = {}) {
  return new Request('https://bikraabna.tech/api/contact', {
    method: 'POST', headers: { origin: 'https://bikraabna.tech', 'content-type': 'application/json', ...options.headers },
    body: options.body ?? JSON.stringify(payload),
  })
}

beforeEach(() => {
  originalEnv = Object.fromEntries(envKeys.map(key => [key, process.env[key]]))
  Object.assign(process.env, { GMAIL_USER: 'sender@example.com', GMAIL_APP_PASSWORD: 'test-password', CONTACT_TO_EMAIL: 'owner@example.com', TURNSTILE_SECRET_KEY: 'test-secret', NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site' })
  transport = { sendMail: mock.fn(async () => ({ accepted: ['owner@example.com'] })), close: mock.fn() }
  mock.method(nodemailer, 'createTransport', () => transport)
  verifier = mock.method(globalThis, 'fetch', async () => Response.json({ success: true, hostname: 'bikraabna.tech', action: 'contact' }))
  mock.method(console, 'error', () => {})
})
afterEach(() => {
  mock.restoreAll()
  for (const key of envKeys) { if (originalEnv[key] === undefined) delete process.env[key]; else process.env[key] = originalEnv[key] }
})

test('sends only to configured inbox, using visitor as Reply-To', async () => {
  const response = await POST(request({ ...valid, name: ' Visitor ', to: 'attacker@example.com', message: '<script>alert(1)</script>' }))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true })
  const mail = transport.sendMail.mock.calls[0].arguments[0]
  assert.equal(mail.to, 'owner@example.com')
  assert.equal(mail.from.address, 'sender@example.com')
  assert.deepEqual(mail.replyTo, { name: 'Visitor', address: valid.email })
  assert.equal(mail.subject, 'Portfolio contact')
  assert.match(mail.text, /<script>alert\(1\)<\/script>/)
  assert.equal(mail.html, undefined)
  assert.equal(transport.close.mock.callCount(), 1)
  assert.equal(verifier.mock.callCount(), 1)
})

test('rejects cross-origin requests before verification or SMTP', async () => {
  assert.equal((await POST(request(valid, { headers: { origin: 'https://evil.example' } }))).status, 403)
  assert.equal(verifier.mock.callCount(), 0)
  assert.equal(transport.sendMail.mock.callCount(), 0)
})

test('rejects malformed JSON and unsupported content type', async () => {
  assert.equal((await POST(request(valid, { body: '{' }))).status, 400)
  assert.equal((await POST(request(valid, { headers: { 'content-type': 'text/plain' } }))).status, 415)
})

test('enforces actual body limit even without Content-Length', async () => {
  assert.equal((await POST(request(valid, { body: 'x'.repeat(16385) }))).status, 413)
  assert.equal(transport.sendMail.mock.callCount(), 0)
})

test('rejects missing fields, excessive lengths, and header injection', async () => {
  for (const payload of [null, [], { ...valid, name: ' ' }, { ...valid, name: 'x'.repeat(101) }, { ...valid, email: 'invalid' }, { ...valid, email: 'x'.repeat(255) }, { ...valid, email: 'a@b.com\r\nBcc:other@example.com' }, { ...valid, name: 'A\r\nBcc:other@example.com' }, { ...valid, message: ' ' }, { ...valid, message: 'x'.repeat(5001) }]) {
    assert.equal((await POST(request(payload))).status, 400)
  }
  assert.equal(transport.sendMail.mock.callCount(), 0)
})

test('requires configured credentials without exposing secrets', async () => {
  delete process.env.GMAIL_APP_PASSWORD
  const response = await POST(request())
  assert.equal(response.status, 503)
  assert.equal(verifier.mock.callCount(), 0)
  assert.doesNotMatch(await response.text(), /test-secret|test-password/)
})

test('rejects missing and oversized verification tokens', async () => {
  for (const token of ['', 'x'.repeat(2049)]) assert.equal((await POST(request({ ...valid, turnstileToken: token }))).status, 403)
  assert.equal(verifier.mock.callCount(), 0)
})

test('rejects expired tokens, wrong hostname, and wrong action before SMTP', async () => {
  for (const result of [{ success: false, 'error-codes': ['timeout-or-duplicate'] }, { success: true, hostname: 'evil.example', action: 'contact' }, { success: true, hostname: 'bikraabna.tech', action: 'login' }]) {
    verifier.mock.mockImplementation(async () => Response.json(result))
    assert.equal((await POST(request())).status, 403)
  }
  assert.equal(transport.sendMail.mock.callCount(), 0)
})

test('handles verification outage without sending email', async () => {
  verifier.mock.mockImplementation(async () => { throw new Error('network unavailable') })
  assert.equal((await POST(request())).status, 502)
  assert.equal(transport.sendMail.mock.callCount(), 0)
})

test('reports SMTP rejection and closes transport', async () => {
  transport.sendMail.mock.mockImplementation(async () => { throw new Error('secret SMTP diagnostic') })
  const response = await POST(request())
  assert.equal(response.status, 502)
  assert.doesNotMatch(await response.text(), /secret SMTP diagnostic/)
  assert.equal(transport.close.mock.callCount(), 1)
})

test('does not report success when SMTP accepted no recipients', async () => {
  transport.sendMail.mock.mockImplementation(async () => ({ accepted: [] }))
  assert.equal((await POST(request())).status, 502)
})
