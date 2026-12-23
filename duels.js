import { randomBytes } from 'node:crypto'
import { quiz, validTopic } from './quizzes.js'
import { score, unpack, validAnswer } from './src/quiz.js'

const day = 86400000
export function duelApi(db, membership, fail) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS duels(
      id INTEGER PRIMARY KEY AUTOINCREMENT, circle INTEGER NOT NULL,
      host INTEGER NOT NULL, guest INTEGER NOT NULL, topic TEXT NOT NULL, created INTEGER NOT NULL,
      questions TEXT NOT NULL, hostAnswers TEXT DEFAULT '[]', guestAnswers TEXT DEFAULT '[]', finished INTEGER,
      FOREIGN KEY(circle,host) REFERENCES members(circle,person) ON DELETE CASCADE,
      FOREIGN KEY(circle,guest) REFERENCES members(circle,person) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS duel_host ON duels(host,created);
    CREATE INDEX IF NOT EXISTS duel_guest ON duels(guest,created);
  `)
  const sql = (q) => db.prepare(q)
  const visible = `((finished IS NULL AND created>?) OR finished>?)`
  const cutoffs = () => [Date.now() - 2 * day, Date.now() - 7 * day]
  const select = `SELECT d.*,p.name FROM duels d JOIN people p ON p.id=CASE WHEN host=? THEN guest ELSE host END
    WHERE (host=? OR guest=?) AND ${visible}`
  function present(row, uid, detail = false) {
    const sent = row.host === uid
    const rival = { id: sent ? row.guest : row.host, name: row.name }
    const mine = JSON.parse(sent ? row.hostAnswers : row.guestAnswers)
    const other = JSON.parse(sent ? row.guestAnswers : row.hostAnswers)
    const { id, created, topic, finished } = row
    const result = {
      id,
      created,
      topic,
      sent,
      rival,
      done: mine.length,
      other: other.length,
      finished,
      expires: created + 2 * day,
    }
    if (detail || finished) {
      const questions = JSON.parse(row.questions)
      const { mode } = unpack(topic)
      if (detail) Object.assign(result, { questions, answers: mine })
      if (mine.length === 5) result.points = score(mode, questions, mine)
      if (finished) result.theirs = score(mode, questions, other)
    }
    return result
  }
  function list(group, uid) {
    return sql(select + ' AND circle=? ORDER BY finished IS NULL DESC,id DESC LIMIT 30')
      .all(uid, uid, uid, ...cutoffs(), group)
      .map((r) => present(r, uid))
  }
  function notices(uid) {
    return sql(`SELECT d.id,d.circle,p.name,
      coalesce(finished,created) AS created,
      CASE WHEN finished IS NULL THEN 'invite' ELSE 'result' END AS kind
      FROM duels d JOIN people p ON p.id=CASE WHEN host=? THEN guest ELSE host END
      WHERE (guest=? OR host=?) AND ${visible} AND (finished IS NOT NULL OR (guest=? AND guestAnswers='[]'))
      ORDER BY 4 DESC LIMIT 30`).all(uid, uid, uid, ...cutoffs(), uid)
  }
  const invited = new Map()
  setInterval(() => invited.clear(), 60000).unref()
  function play(uid, { action, group, id, topic, friend, answer, step }) {
    if (!uid) fail('سجّل الدخول أولًا', 401)
    if (!Number.isSafeInteger(group) || group <= 0) fail('مجموعة غير صالحة')
    membership(group, uid)
    if (action === 'invite') {
      if (!Number.isSafeInteger(friend) || friend === uid || !validTopic(topic))
        fail('اختر رفيقًا واختبارًا')
      membership(group, friend)
      invited.set(uid, (invited.get(uid) || 0) + 1)
      if (invited.get(uid) > 10) fail('تمهّل قليلًا قبل إرسال دعوة جديدة', 429)
      sql('DELETE FROM duels WHERE (finished IS NULL AND created<=?) OR finished<=?').run(...cutoffs())
      const pending = sql(
        'SELECT circle,host,guest FROM duels WHERE finished IS NULL AND (host IN (?,?) OR guest IN (?,?))',
      ).all(uid, friend, uid, friend)
      if (
        pending.some(
          (d) =>
            d.circle === group &&
            ((d.host === uid && d.guest === friend) || (d.host === friend && d.guest === uid)),
        )
      )
        fail('بينكما تحدٍّ قائم في هذه المجموعة. أكملاه أولًا.', 409)
      if ([uid, friend].some((p) => pending.filter((d) => d.host === p || d.guest === p).length >= 10))
        fail('أحدكما لديه عشر جولات مفتوحة. أكملا جولة أولًا.')
      const questions = quiz(topic, randomBytes(12).toString('hex'), false)
      id = sql('INSERT INTO duels(circle,host,guest,topic,created,questions) VALUES(?,?,?,?,?,?)').run(
        group,
        uid,
        friend,
        topic,
        Date.now(),
        JSON.stringify(questions),
      ).lastInsertRowid
    }
    if (!Number.isSafeInteger(id)) fail('تحدٍّ غير صالح')
    const row = sql(select + ' AND d.id=? AND circle=?').get(uid, uid, uid, ...cutoffs(), id, group)
    if (!row) fail('انتهت مهلة التحدّي أو لم يعد متاحًا لك', 404)
    if (action === 'view' || action === 'invite') return present(row, uid, true)
    if (row.finished) fail('اكتملت الجولة بالفعل', 409)
    if (action === 'cancel') {
      sql('DELETE FROM duels WHERE id=?').run(id)
      return {}
    }
    if (action !== 'answer') fail('طلب غير صالح')
    const { questions, answers, other } = present(row, uid, true)
    if (answers.length !== step || step >= questions.length)
      fail('تم حفظ إجابتك بالفعل. حدّث الجولة.', 409)
    if (!validAnswer(unpack(row.topic).mode, questions[step], answer))
      fail('اختر إجابة من الخيارات المتاحة')
    answers.push(answer)
    const col = uid === row.host ? 'hostAnswers' : 'guestAnswers'
    row[col] = JSON.stringify(answers)
    if (answers.length === 5 && other === 5) row.finished = Date.now()
    sql('UPDATE duels SET ' + col + '=?,finished=? WHERE id=?').run(row[col], row.finished, id)
    return present(row, uid, true)
  }
  return { play, list, notices }
}
