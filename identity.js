import { OAuth2Client } from 'google-auth-library'
import { randomBytes, createHash, createHmac } from 'node:crypto'

export const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || ''
const google = googleClientId ? new OAuth2Client(googleClientId) : null
const invalid = (message, status = 400) => {
  throw Object.assign(new Error(message), { status })
}
export const tokenKey = (token) => 'v1:' + createHash('sha256').update(token).digest('hex')
export const editorKeyFor = (key, token) => 'v1:' + createHmac('sha256', key).update(token).digest('hex')

export function migrateIdentity(db, key) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const columns = db.prepare('PRAGMA table_info(people)').all()
    for (const col of ['email', 'googleSub', 'googleEmail']) {
      if (!columns.some((c) => c.name === col)) db.exec('ALTER TABLE people ADD COLUMN ' + col + ' TEXT')
    }
    db.exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS email_idx ON people(email COLLATE NOCASE);
      CREATE UNIQUE INDEX IF NOT EXISTS google_idx ON people(googleSub);
      CREATE TABLE IF NOT EXISTS google_challenges(id TEXT PRIMARY KEY,expires INTEGER NOT NULL);
    `)
    // Preserve existing sign-ins while replacing raw bearer credentials on disk.
    for (const table of ['sessions', 'editors']) {
      const update = db.prepare('UPDATE ' + table + ' SET token=? WHERE token=?')
      for (const { token } of db
        .prepare('SELECT token FROM ' + table + ' WHERE length(token)=64')
        .all()) {
        update.run(table === 'sessions' ? tokenKey(token) : editorKeyFor(key, token), token)
      }
    }
    db.prepare('UPDATE editors SET expires=min(expires,?)').run(Date.now() + 3600000)
    db.exec('COMMIT')
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
}
export function emailAddress(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
  const [local, domain] = email.split('@')
  if (
    email.length > 254 ||
    !domain ||
    local.length > 64 ||
    !/^[a-z0-9_+.%'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    domain.split('.').some((x) => x.startsWith('-') || x.endsWith('-') || x.length > 63)
  )
    invalid('أدخل عنوان بريد إلكتروني صالحًا')
  return email
}
export function googleChallenge(sql, res, secure) {
  if (!google) return { clientId: null }
  const nonce = randomBytes(32).toString('hex')
  sql('INSERT INTO google_challenges VALUES(?,?)').run(tokenKey(nonce), Date.now() + 300000)
  res.setHeader(
    'Set-Cookie',
    'rifqa_nonce=' + nonce + '; HttpOnly; SameSite=Strict; Path=/api/google; Max-Age=300' + secure,
  )
  return { clientId: googleClientId, nonce }
}
export async function googlePerson(sql, req, body) {
  if (!google) invalid('الدخول عبر Google غير مفعّل حاليًا', 503)
  const nonce = req.headers.cookie?.match(/(?:^|;\s*)rifqa_nonce=([a-f0-9]{64})\b/)?.[1]
  if (
    !nonce ||
    !sql('DELETE FROM google_challenges WHERE id=? AND expires>?').run(tokenKey(nonce), Date.now())
      .changes
  )
    invalid('انتهت محاولة الدخول، افتح النافذة من جديد', 401)
  let claims
  try {
    if (typeof body.credential === 'string' && body.credential.length <= 8192) {
      const ticket = await google.verifyIdToken({ idToken: body.credential, audience: googleClientId })
      claims = ticket.getPayload()
    }
  } catch {}
  if (
    !claims?.sub ||
    claims.nonce !== nonce ||
    claims.email_verified !== true ||
    claims.aud !== googleClientId
  )
    invalid('تعذّر التحقق من حساب Google، أعد المحاولة', 401)
  const email = emailAddress(claims.email)
  // Only the provider's verified subject identifies this account. Never link by an unverified address.
  let person = sql('SELECT * FROM people WHERE googleSub=?').get(claims.sub)
  if (!person) {
    const name = 'رفيق ' + randomBytes(5).toString('hex')
    const row = sql('INSERT INTO people(name,googleSub,googleEmail,progress) VALUES(?,?,?,?)').run(
      name,
      claims.sub,
      email,
      JSON.stringify(body.progress || null),
    )
    person = sql('SELECT * FROM people WHERE id=?').get(row.lastInsertRowid)
  } else if (person.googleEmail !== email) {
    sql('UPDATE people SET googleEmail=? WHERE id=?').run(email, person.id)
    person.googleEmail = email
  }
  return person
}
