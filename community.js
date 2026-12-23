import { duelApi } from './duels.js'
import { randomBytes } from 'node:crypto'
import { quiz, validTopic } from './quizzes.js'
import { score, unpack, validAnswer } from './src/quiz.js'

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status })
}
const code = () => randomBytes(9).toString('hex').toUpperCase()
const dateKey = () => new Date().toISOString().slice(0, 10)

export function communityApi(db) {
  db.exec(`
 CREATE TABLE IF NOT EXISTS circles(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, owner INTEGER NOT NULL REFERENCES people, invite TEXT UNIQUE NOT NULL);
 CREATE TABLE IF NOT EXISTS members(circle INTEGER REFERENCES circles ON DELETE CASCADE, person INTEGER REFERENCES people, PRIMARY KEY(circle,person));
 CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT,circle INTEGER REFERENCES circles ON DELETE CASCADE,owner INTEGER REFERENCES people,body TEXT NOT NULL,created INTEGER NOT NULL,parent INTEGER REFERENCES messages ON DELETE CASCADE);
 CREATE INDEX IF NOT EXISTS messages_circle ON messages(circle,parent,id);
 CREATE TABLE IF NOT EXISTS cheers(post INTEGER REFERENCES messages ON DELETE CASCADE, owner INTEGER REFERENCES people,PRIMARY KEY(post,owner));
 CREATE TABLE IF NOT EXISTS scores(circle INTEGER NOT NULL,day TEXT NOT NULL,topic TEXT NOT NULL,person INTEGER REFERENCES people,points INTEGER NOT NULL,PRIMARY KEY(circle,day,topic,person));
 `)
  const sql = (q) => db.prepare(q)
  const attempts = new Map()
  setInterval(() => attempts.clear(), 60000).unref()
  function membership(group, uid) {
    const row = sql(
      'SELECT id,name,owner,invite FROM circles c JOIN members m ON c.id=m.circle WHERE c.id=? AND m.person=?',
    ).get(group, uid)
    if (!row) fail('هذه المجموعة غير متاحة لك', 403)
    if (row.owner !== uid) delete row.invite
    return row
  }
  const duels = duelApi(db, membership, fail)
  function challenge(uid, body) {
    const { topic, answers, group = 0 } = body
    if (!Number.isSafeInteger(group) || !validTopic(topic)) fail('طلب غير صالح')
    if (group) membership(group, uid)
    const { mode } = unpack(topic)
    const day = dateKey(),
      questions = quiz(topic, day)
    if (answers !== undefined) {
      if (!uid) fail('سجّل الدخول لنشر النتيجة', 401)
      if (day !== body.day) fail('تغيّر تحدّي اليوم، ابدأ من جديد')
      if (
        !Array.isArray(answers) ||
        answers.length !== 5 ||
        questions.some((q, i) => !validAnswer(mode, q, answers[i]))
      )
        fail('أجب عن كل الأسئلة أولًا')
      const points = score(mode, questions, answers)
      sql(
        'INSERT INTO scores VALUES(?,?,?,?,?) ON CONFLICT(circle,day,topic,person) DO UPDATE SET points=max(points,excluded.points)',
      ).run(group, day, topic, uid, points)
      sql("DELETE FROM scores WHERE day < date('now','-7 days')").run()
    }
    const ranking = sql(
      'SELECT person AS id,name,points FROM scores JOIN people ON people.id=person WHERE circle=? AND day=? AND topic=? ORDER BY points DESC,name LIMIT 10',
    ).all(group, day, topic)
    const best = sql('SELECT points FROM scores WHERE circle=? AND day=? AND topic=? AND person=?').get(
      group,
      day,
      topic,
      uid,
    )?.points
    return { questions, day, ranking, best }
  }
  function circles(uid, body) {
    if (!uid) fail('سجّل الدخول أولًا', 401)
    const { action, group, id } = body
    if (action === 'list')
      return {
        items: sql(
          `SELECT id,name,owner,(SELECT count(*) FROM members WHERE circle=c.id) AS size FROM circles c JOIN members m ON m.circle=c.id WHERE person=? ORDER BY id DESC`,
        ).all(uid),
      }
    if (action === 'create' || action === 'join') {
      attempts.set(uid, (attempts.get(uid) || 0) + 1)
      if (attempts.get(uid) > 20) fail('أعد المحاولة بعد دقيقة', 429)
      if (action === 'create') {
        const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : ''
        if (name.length < 2 || name.length > 48) fail('اختر اسمًا من حرفين إلى ٤٨ حرفًا')
        const id = sql('INSERT INTO circles(name,owner,invite) VALUES(?,?,?)').run(
          name,
          uid,
          code(),
        ).lastInsertRowid
        sql('INSERT INTO members VALUES(?,?)').run(id, uid)
        return { id }
      }
      const found = sql('SELECT id FROM circles WHERE invite=?').get(
        String(body.invite || '')
          .toUpperCase()
          .replace(/[\s-]/g, ''),
      )
      if (!found) fail('رمز الدعوة غير صحيح أو تم تغييره')
      sql('INSERT OR IGNORE INTO members VALUES(?,?)').run(found.id, uid)
      return { id: found.id }
    }
    if (!Number.isSafeInteger(group) || group <= 0) fail('مجموعة غير صالحة')
    const room = membership(group, uid),
      owner = room.owner === uid
    if (['renew', 'remove', 'disband'].includes(action) && !owner)
      fail('هذه الخاصية لمنشئ المجموعة فقط', 403)
    if (action === 'disband') {
      sql('DELETE FROM scores WHERE circle=?').run(group)
      sql('DELETE FROM circles WHERE id=?').run(group)
      return {}
    }
    if (action === 'remove' || action === 'leave') {
      const person = action === 'leave' ? uid : id
      if (!Number.isSafeInteger(person) || person === room.owner) fail('لا يمكن إزالة منشئ المجموعة')
      if (!sql('DELETE FROM members WHERE circle=? AND person=?').run(group, person).changes)
        fail('العضو غير موجود')
      sql('DELETE FROM scores WHERE circle=? AND person=?').run(group, person)
      if (action === 'leave') return {}
    }
    if (action === 'renew' || action === 'remove') {
      room.invite = code()
      sql('UPDATE circles SET invite=? WHERE id=?').run(room.invite, group)
    }
    if (action === 'post') {
      const message = typeof body.message === 'string' ? body.message.trim() : ''
      if (!message || message.length > 600) fail('اكتب رسالة لا تتجاوز ٦٠٠ حرف')
      if (
        id &&
        (!Number.isSafeInteger(id) ||
          !sql('SELECT id FROM messages WHERE circle=? AND id=? AND parent IS NULL').get(group, id))
      )
        fail('لم يعد المنشور متاحًا')
      if (
        sql('SELECT count(*) AS n FROM messages WHERE owner=? AND created>?').get(
          uid,
          Date.now() - 60000,
        ).n >= 20
      )
        fail('تمهّل قليلًا قبل النشر مجددًا', 429)
      sql('INSERT INTO messages(circle,owner,body,created,parent) VALUES(?,?,?,?,?)').run(
        group,
        uid,
        message,
        Date.now(),
        id || null,
      )
    }
    if (action === 'delete' || action === 'heart') {
      const msg =
        Number.isSafeInteger(id) &&
        sql('SELECT owner FROM messages WHERE id=? AND circle=?').get(id, group)
      if (!msg) fail('الرسالة غير موجودة', 404)
      if (action === 'delete') {
        if (msg.owner !== uid && !owner) fail('لا يمكنك حذف المشاركة', 403)
        sql('DELETE FROM messages WHERE id=?').run(id)
      } else if (body.liked === true) sql('INSERT OR IGNORE INTO cheers VALUES(?,?)').run(id, uid)
      else {
        const removed = sql('DELETE FROM cheers WHERE post=? AND owner=?').run(id, uid).changes
        if (!removed && body.liked === undefined) sql('INSERT INTO cheers VALUES(?,?)').run(id, uid)
      }
    }
    const members = sql(
      'SELECT id,name FROM members JOIN people ON person=people.id WHERE circle=? ORDER BY id',
    ).all(group)
    const stmt = `SELECT m.id,m.owner,name,m.body,m.created,m.parent,
     (SELECT count(*) FROM cheers WHERE post=m.id) AS hearts,
     EXISTS(SELECT 1 FROM cheers WHERE post=m.id AND owner=?) AS liked
     FROM messages m JOIN people u ON m.owner=u.id WHERE m.circle=? AND `
    const posts = sql(stmt + 'm.parent IS NULL ORDER BY m.id DESC LIMIT 100').all(uid, group)
    const replies = sql(
      stmt +
        'm.parent IN (SELECT id FROM messages WHERE circle=? AND parent IS NULL ORDER BY id DESC LIMIT 100) ORDER BY m.id',
    ).all(uid, group, group)
    return {
      ...room,
      duels: duels.list(group, uid),
      members,
      posts: posts.map((p) => ({ ...p, replies: replies.filter((r) => r.parent === p.id) })),
    }
  }
  return { circles, challenge, duels }
}
