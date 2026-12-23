import {
  migrateIdentity,
  emailAddress,
  googleClientId,
  googleChallenge,
  googlePerson,
  tokenKey,
  editorKeyFor,
} from './identity.js'
import { communityApi } from './community.js'
import { youtubeId } from './src/youtube.js'
import { writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync, readFileSync, statSync, createReadStream } from 'node:fs'
import { extname, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

process.umask(0o077)
mkdirSync('data', { recursive: true, mode: 0o700 })
const db = new DatabaseSync(process.env.RIFQA_DB || 'data/rifqa.db')
db.exec(`
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS people(id INTEGER PRIMARY KEY, name TEXT UNIQUE, salt TEXT, secret BLOB, progress TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, owner INTEGER REFERENCES people, expires INTEGER);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER REFERENCES people, body TEXT, created INTEGER, parent INTEGER REFERENCES posts ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS hearts(post INTEGER REFERENCES posts ON DELETE CASCADE, owner INTEGER REFERENCES people, created INTEGER, PRIMARY KEY (post,owner));
CREATE TABLE IF NOT EXISTS library(video TEXT PRIMARY KEY, title TEXT NOT NULL, topic INTEGER NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS editors(token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS parent_id ON posts(parent);
INSERT OR IGNORE INTO people(id,name) VALUES(1,'فريق رِفقة');
INSERT OR IGNORE INTO posts(id,owner,body,created) VALUES(1,1,'أهلًا بك في رِفقة 🌿 ما السورة التي تحفظها هذه الأيام؟ شاركنا هدفك لنشجّع بعضنا على الاستمرار.',0);
`)
const community = communityApi(db)
const sql = (q) => db.prepare(q)
const now = () => Date.now()
const generate = () => randomBytes(32).toString('hex')
// A private installation key authorizes shared library changes. Never serve it as a static file.
function librarySecret() {
  if (process.env.RIFQA_EDITOR_KEY) return process.env.RIFQA_EDITOR_KEY
  if (process.env.RIFQA_DB === ':memory:') return generate()
  const path = 'data/content-key.txt'
  if (!statSync(path, { throwIfNoEntry: false }))
    writeFileSync(path, randomBytes(18).toString('base64url') + '\n', { flag: 'wx', mode: 0o600 })
  return readFileSync(path, 'utf8').trim()
}
const editorKey = Buffer.from(librarySecret())
migrateIdentity(db, editorKey)
const editorDigest = (token) => editorKeyFor(editorKey, token)
const hash = promisify(scrypt)
function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status })
}
const limits = new Map()
setInterval(() => {
  limits.clear()
  sql('DELETE FROM google_challenges WHERE expires<?').run(now())
  sql('DELETE FROM editors WHERE expires<?').run(now())
  sql('DELETE FROM sessions WHERE expires<?').run(now())
}, 60000).unref()
function throttle(key, max) {
  const total = (limits.get(key) || 0) + 1
  if (total > max) fail('حاول مجددًا بعد دقيقة', 429)
  limits.set(key, total)
}
function https(req) {
  return req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https'
}
async function api(req, res, path) {
  const secure = https(req) ? '; Secure' : ''
  const cookie = req.headers.cookie?.match(/(?:^|;\s*)rifqa=([a-f0-9]{64})\b/)?.[1] || ''
  const tabSession = req.headers['x-rifqa-session']
  const activeSession =
    typeof tabSession === 'string' && /^[a-f0-9]{64}$/.test(tabSession) ? tabSession : cookie
  const user = sql(
    'SELECT id,name,email,googleEmail,progress FROM people JOIN sessions ON id=owner WHERE token=? AND expires>?',
  ).get(tokenKey(activeSession), now())
  const uid = user?.id || 0
  function account(p) {
    return p
      ? {
          id: p.id,
          name: p.name,
          email: p.googleEmail || p.email || null,
          google: !!p.googleEmail,
          progress: JSON.parse(p.progress || 'null'),
        }
      : null
  }
  const editorToken = req.headers.cookie?.match(/(?:^|;\s*)rifqa_editor=([a-f0-9]{64})\b/)?.[1] || ''
  const editor = () =>
    !!sql('SELECT 1 FROM editors WHERE token=? AND expires>?').get(editorDigest(editorToken), now())
  function catalog() {
    return {
      editor: editor(),
      items: sql('SELECT video,title,topic FROM library ORDER BY created DESC').all(),
    }
  }
  if (req.method === 'GET') {
    if (path === '/api/library') return catalog()
    if (path === '/api/me') return account(user)
    if (path === '/api/feed') {
      const stmt = `SELECT p.id, p.owner, name, body, created, parent,
        (SELECT COUNT(*) FROM hearts WHERE post=p.id) AS hearts,
        EXISTS(SELECT 1 FROM hearts WHERE post=p.id AND owner=?) AS liked
        FROM posts p JOIN people u ON u.id=p.owner `
      const posts = sql(stmt + ' WHERE parent IS NULL ORDER BY p.id DESC LIMIT 100').all(uid)
      const replies = sql(
        stmt +
          ' WHERE parent IN (SELECT id FROM posts WHERE parent IS NULL ORDER BY id DESC LIMIT 100) ORDER BY p.id',
      ).all(uid)
      const notices = uid
        ? sql(`SELECT c.created AS created, u.name, 'reply' AS kind, p.id FROM posts c JOIN people u ON c.owner=u.id JOIN posts p ON c.parent=p.id WHERE p.owner=? AND c.owner!=?
        UNION ALL SELECT h.created,u.name,CASE WHEN p.parent IS NULL THEN 'like' ELSE 'replyLike' END,coalesce(p.parent,p.id) FROM hearts h JOIN people u ON u.id=h.owner JOIN posts p ON h.post=p.id WHERE p.owner=? AND h.owner!=? ORDER BY 1 DESC LIMIT 30`).all(
            uid,
            uid,
            uid,
            uid,
          )
        : []
      return {
        posts: posts.map((p) => ({ ...p, replies: replies.filter((r) => r.parent === p.id) })),
        notices: uid
          ? [...notices, ...community.duels.notices(uid)]
              .sort((a, b) => b.created - a.created)
              .slice(0, 30)
          : [],
      }
    }
    fail('غير موجود', 404)
  }
  if (
    req.method !== 'POST' ||
    req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json' ||
    (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') ||
    (!req.headers['sec-fetch-site'] &&
      req.headers.origin &&
      !['https://' + req.headers.host, 'http://' + req.headers.host].includes(req.headers.origin))
  )
    fail('طلب غير صالح', 403)
  let chunks = [],
    size = 0
  for await (const chunk of req) {
    if ((size += chunk.length) > 350000) fail('حجم الطلب كبير', 413)
    chunks.push(chunk)
  }
  let body
  try {
    body = JSON.parse(Buffer.concat(chunks))
  } catch {
    fail('تعذّر قراءة الطلب')
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail('طلب غير صالح')
  if (path === '/api/duel') return community.duels.play(uid, body)
  if (path === '/api/challenge') return community.challenge(uid, body)
  if (path === '/api/circles') return community.circles(uid, body)
  const clearEditor = () => {
    sql('DELETE FROM editors WHERE token=?').run(editorDigest(editorToken))
    res.appendHeader(
      'Set-Cookie',
      'rifqa_editor=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' + secure,
    )
  }
  if (path === '/api/editor') {
    if (body.leave) {
      clearEditor()
      return { editor: false }
    }
    const address = 'editor-' + req.socket.remoteAddress
    throttle(address, 6)
    const entered = Buffer.from(typeof body.key === 'string' ? body.key.trim() : '')
    if (!editorKey.length || entered.length !== editorKey.length || !timingSafeEqual(editorKey, entered))
      fail('مفتاح الإدارة غير صحيح', 403)
    const token = generate()
    sql('DELETE FROM editors WHERE token=?').run(editorDigest(editorToken))
    sql('INSERT INTO editors VALUES(?,?)').run(editorDigest(token), now() + 3600000)
    res.setHeader(
      'Set-Cookie',
      'rifqa_editor=' + token + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600' + secure,
    )
    return { editor: true }
  }
  if (path === '/api/library') {
    if (!editor()) fail('فعّل إدارة المكتبة أولًا', 403)
    const video = youtubeId(body.url)
    if (!video) fail('أدخل رابط فيديو يوتيوب صالحًا')
    if (body.remove) sql('DELETE FROM library WHERE video=?').run(video)
    else {
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      if (!title || title.length > 120 || ![1, 2, 3].includes(body.topic))
        fail('تحقق من عنوان الفيديو وتصنيفه')
      if (
        !sql('INSERT OR IGNORE INTO library VALUES(?,?,?,?)').run(video, title, body.topic, now())
          .changes
      )
        fail('الفيديو موجود في المكتبة العامة')
    }
    return catalog()
  }
  const setSession = (token) =>
    res.setHeader(
      'Set-Cookie',
      'rifqa=' + token + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' + (token ? 2592000 : 0) + secure,
    )
  function signIn(person, tab = false) {
    const token = generate()
    sql('DELETE FROM sessions WHERE token IN (?,?)').run(tokenKey(activeSession), tokenKey(cookie))
    sql('INSERT INTO sessions VALUES(?,?,?)').run(
      tokenKey(token),
      person.id,
      now() + (tab ? 43200000 : 2592000000),
    )
    if (!tab) setSession(token)
    if (editorToken) clearEditor()
    return tab ? { tabSession: token } : account(person)
  }
  if (path === '/api/google-options') {
    throttle('google-options-' + req.socket.remoteAddress, 45)
    return googleChallenge(sql, res, secure)
  }
  if (['/api/signup', '/api/login', '/api/google', '/api/email'].includes(path)) {
    throttle('auth-' + req.socket.remoteAddress, 25)
    if (path === '/api/google') return signIn(await googlePerson(sql, req, body))
    const changing = path === '/api/email'
    if (changing && !uid) fail('سجّل الدخول أولًا', 401)
    const signup = path === '/api/signup'
    const name = String(body.name || '')
      .trim()
      .normalize('NFC')
      .replace(/\s+/g, ' ')
    const byEmail = !signup && !changing && name.includes('@')
    if (
      !byEmail &&
      !changing &&
      (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]{1,29}$/u.test(name) ||
        name.replace(/\p{M}/gu, '') === 'فريق رفقة')
    )
      fail('اختر اسمًا من حرفين إلى ٣٠ حرفًا، دون رموز خاصة')
    if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128)
      fail('اكتب كلمة مرور بين ٨ و١٢٨ حرفًا')
    const email = byEmail
      ? emailAddress(name)
      : changing || (signup && body.email)
        ? emailAddress(body.email)
        : null
    const person = changing
      ? sql('SELECT * FROM people WHERE id=?').get(uid)
      : byEmail
        ? sql('SELECT * FROM people WHERE email=? COLLATE NOCASE').get(email)
        : sql('SELECT * FROM people WHERE name=?').get(name)
    if (!signup) throttle('person-' + (person?.id || name.toLowerCase()), 12)
    const salt = person?.salt || generate()
    const secret = await hash(body.password, salt, 64)
    if (signup) {
      const result = sql(
        'INSERT OR IGNORE INTO people(name,email,salt,secret,progress) VALUES(?,?,?,?,?)',
      ).run(name, email, salt, secret, JSON.stringify(body.progress || null))
      if (!result.changes) fail('اسم المستخدم أو البريد مسجّل مسبقًا', 409)
      return signIn(sql('SELECT * FROM people WHERE id=?').get(result.lastInsertRowid))
    }
    if (!person?.secret || !timingSafeEqual(person.secret, secret)) fail('بيانات الدخول غير صحيحة', 401)
    if (changing) {
      if (!sql('UPDATE OR IGNORE people SET email=? WHERE id=?').run(email, uid).changes)
        fail('هذا البريد مسجّل مسبقًا', 409)
      return { email }
    }
    return signIn(person, body.tabSession === true)
  }
  if (path === '/api/logout-all' && uid) {
    sql('DELETE FROM sessions WHERE owner=?').run(uid)
    setSession('')
    clearEditor()
    return {}
  }
  if (path === '/api/logout') {
    sql('DELETE FROM sessions WHERE token IN (?,?)').run(tokenKey(activeSession), tokenKey(cookie))
    setSession('')
    clearEditor()
    return {}
  }
  if (!uid) fail('سجّل الدخول أولًا', 401)
  if (path === '/api/progress') {
    if (body.uid !== uid) fail('تغيّر الحساب، أعد تحميل الصفحة', 409)
    sql('UPDATE people SET progress=? WHERE id=?').run(JSON.stringify(body.progress || null), uid)
    return {}
  }
  const id = Number.isSafeInteger(body.id) ? body.id : 0
  const post = sql('SELECT parent FROM posts WHERE id=?').get(id)
  if (path === '/api/post') {
    const message = String(body.message || '').trim()
    if (!message || message.length > 600) fail('اكتب رسالة لا تتجاوز ٦٠٠ حرف')
    if (id && (!post || post.parent !== null)) fail('لم يعد المنشور متاحًا')
    if (
      sql('SELECT COUNT(*) AS n FROM posts WHERE owner=? AND created>?').get(uid, now() - 60000).n >= 15
    )
      fail('تمهّل قليلًا قبل النشر مجددًا', 429)
    return {
      id: sql('INSERT INTO posts(owner,body,created,parent) VALUES(?,?,?,?)').run(
        uid,
        message,
        now(),
        id || null,
      ).lastInsertRowid,
    }
  }
  if (path === '/api/heart') {
    if (!post) fail('لم تعد المشاركة أو التعليق متاحًا', 404)
    if (body.liked === true) sql('INSERT OR IGNORE INTO hearts VALUES(?,?,?)').run(id, uid, now())
    else {
      const removed = sql('DELETE FROM hearts WHERE owner=? AND post=?').run(uid, id).changes
      if (!removed && body.liked === undefined)
        sql('INSERT INTO hearts VALUES(?,?,?)').run(id, uid, now())
    }
    return {}
  }
  if (path === '/api/delete') {
    if (!sql('DELETE FROM posts WHERE id=? AND owner=?').run(id, uid).changes)
      fail('لا يمكن حذف هذه المشاركة', 403)
    return {}
  }
  fail('غير موجود', 404)
}
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.json': 'application/json',
}
// Only the managed preview can be embedded by the ChatGPT host. Never infer this from request headers.
const preview = /^[a-z0-9]+--[0-9]+--preview\.chatgpt\.site$/.test(process.env.CODEX_PREVIEW_HOST || '')
const ancestors = preview ? "'self' https://chatgpt.com" : "'self'"
const zipped = new Map()
createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(self)')
  if (!preview) res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups')
  if (https(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000')
  const gis = googleClientId ? ' https://accounts.google.com' : ''
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; object-src 'none'; frame-ancestors ${ancestors}; script-src 'self'${gis}; style-src 'self' 'unsafe-inline'${gis}; img-src 'self' data: https://i.ytimg.com https://archive.org https://*.archive.org; frame-src${gis} https://www.youtube-nocookie.com; connect-src 'self'${gis} https://everyayah.com; media-src 'self' blob: https://everyayah.com https://cdn.islamic.network; base-uri 'none'; form-action 'self'`,
  )
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    if (path.startsWith('/api/')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      return res.end(JSON.stringify(await api(req, res, path)))
    }
    if (!['GET', 'HEAD'].includes(req.method)) fail('غير مسموح', 405)
    const file = resolve('dist', '.' + (path === '/' ? '/index.html' : path))
    const ext = extname(file)
    if (!file.startsWith(resolve('dist') + '/') || !mime[ext]) fail('غير موجود', 404)
    const stat = statSync(file, { throwIfNoEntry: false })
    if (!stat?.isFile()) fail('غير موجود', 404)
    res.setHeader('Content-Type', mime[ext])
    if (ext === '.html') res.setHeader('Cache-Control', 'no-cache')
    if (path.startsWith('/assets/')) res.setHeader('Cache-Control', 'public,max-age=31536000,immutable')
    if (['.js', '.css', '.json'].includes(ext) && req.headers['accept-encoding']?.includes('gzip')) {
      if (zipped.get(file)?.time !== stat.mtimeMs)
        zipped.set(file, { time: stat.mtimeMs, data: gzipSync(readFileSync(file)) })
      res.setHeader('Content-Encoding', 'gzip')
      res.setHeader('Vary', 'Accept-Encoding')
      return res.end(zipped.get(file).data)
    }
    if (ext === '.mp4' || ext === '.mp3') {
      res.setHeader('Accept-Ranges', 'bytes')
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
      if (range && (range[1] || range[2])) {
        const start = range[1] ? Number(range[1]) : Math.max(0, stat.size - Number(range[2]))
        const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1
        if (start > end) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + stat.size })
          return res.end()
        }
        res.writeHead(206, {
          'Content-Range': 'bytes ' + start + '-' + end + '/' + stat.size,
          'Content-Length': end - start + 1,
        })
        return req.method === 'HEAD' ? res.end() : createReadStream(file, { start, end }).pipe(res)
      }
    }
    res.setHeader('Content-Length', stat.size)
    if (req.method === 'HEAD') return res.end()
    createReadStream(file).pipe(res)
  } catch (e) {
    if (!e.status) console.error(e)
    res.writeHead(e.status || 500, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ error: e.status ? e.message : 'حدث خطأ في الخادم' }))
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('Rifqa ready'))
