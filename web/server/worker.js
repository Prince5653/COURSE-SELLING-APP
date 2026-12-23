import { samples, preview, validateCourse } from './catalog.js'
import { asset } from 'virtual:forma-assets'

function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'cache-control': 'private, no-store' } })
}
function error(message, status = 400) {
  return json({ message }, status)
}

function visitor(headers) {
  const id = headers.get('oai-authenticated-user-id')
  const email = headers.get('oai-authenticated-user-email')
  if (!id || !email) return null
  let name = email.split('@')[0]
  if (headers.get('oai-authenticated-user-full-name-encoding') === 'percent-encoded-utf-8') {
    try {
      name = decodeURIComponent(headers.get('oai-authenticated-user-full-name') || '') || name
    } catch {}
  }
  return { id, name, role: 'user' }
}

export async function handle(request, env) {
  const url = new URL(request.url)
  if (!url.pathname.startsWith('/api/')) return asset(url.pathname)
  const path = url.pathname.replace(/^\/api\/v1\//, '')
  const method = request.method
  const person = visitor(request.headers)
  if (method === 'GET' && path === 'user/session')
    return json({ person, hosted: true, checkout: 'demo' })
  if (method === 'GET' && !person && path === 'course/preview')
    return json({ courses: samples.map(preview) })
  if (!person) return error('Sign in to continue.', 401)
  if (
    method !== 'GET' &&
    (request.headers.get('origin') !== url.origin ||
      !request.headers.get('content-type')?.startsWith('application/json'))
  ) {
    return error('Request rejected.', 403)
  }
  const db = env.DB
  const query = (sql, ...args) => db.prepare(sql).bind(...args)
  // The hosted demo isolates personal drafts and enrollments even on a public Site.
  const { results } = await query('SELECT * FROM studio WHERE creator=?', person.id).all()
  const custom = results.map((r) => ({ ...JSON.parse(r.data), _id: r.id, archived: !!r.archived }))
  const all = [...custom, ...samples]
  const available = all.filter((c) => !c.archived)
  if (method === 'GET') {
    if (path === 'course/preview') return json({ courses: available.map(preview) })
    if (path === 'admin/course/bulk') return json({ courses: custom.filter((c) => !c.archived) })
    if (path === 'user/purchases') {
      const { results: owned } = await query(
        'SELECT * FROM library WHERE learner=? ORDER BY rowid DESC',
        person.id,
      ).all()
      return json({
        purchases: owned
          .map((r) => ({
            courseId: all.find((c) => c._id === r.course),
            completed: JSON.parse(r.completed),
          }))
          .filter((p) => p.courseId),
      })
    }
    return error('Unknown route.', 404)
  }
  let body
  if (method !== 'DELETE') {
    try {
      body = await request.json()
    } catch {
      return error('Invalid JSON.')
    }
    if (!body) return error('No data submitted.')
  }
  if (method === 'POST' && path === 'course/purchase') {
    const ids = body.courseIds || [body.courseId]
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > 15 ||
      ids.some((id) => !available.some((c) => c._id === id))
    )
      return error('Invalid selection.')
    await db.batch(
      ids.map((id) =>
        query('INSERT OR IGNORE INTO library (learner, course) VALUES (?,?)', person.id, id),
      ),
    )
    return json({ ok: true }, 201)
  }
  if (path === 'user/progress' && method === 'PUT') {
    const { completed, courseId } = body
    const course = all.find((c) => c._id === courseId)
    if (
      !course ||
      !Array.isArray(completed) ||
      completed.some((n) => !Number.isInteger(n) || n < 0 || n >= course.lessons.length)
    )
      return error('Invalid lessons.')
    const { meta } = await query(
      'UPDATE library SET completed=? WHERE learner=? AND course=?',
      JSON.stringify([...new Set(completed)]),
      person.id,
      courseId,
    ).run()
    return meta.changes ? json({ ok: true }) : error('Enroll first.', 403)
  }
  if (path === 'admin/course' || path.startsWith('admin/course/')) {
    const id = path.split('/')[2]
    if (id && !custom.some((c) => !c.archived && c._id === id)) return error('Unknown course.', 404)
    if (method === 'DELETE' && id) {
      await query(
        'UPDATE studio SET archived=? WHERE creator=? AND id=?',
        new Date().toISOString(),
        person.id,
        id,
      ).run()
      return json({ ok: true })
    }
    if ((method === 'POST' && !id) || (method === 'PUT' && id)) {
      const course = validateCourse(body)
      if (!course)
        return error('Check course fields, HTTPS cover URL and at least two complete lessons.')
      const data = JSON.stringify({ ...course, instructor: person.name })
      if (id) await query('UPDATE studio SET data=? WHERE creator=? AND id=?', data, person.id, id).run()
      else
        await query(
          'INSERT INTO studio(id,creator,data) VALUES (?,?,?)',
          crypto.randomUUID(),
          person.id,
          data,
        ).run()
      return json({ ok: true })
    }
  }
  return error('Unknown route.', 404)
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env)
    } catch (e) {
      console.error('Store error', e.name)
      return error('The studio could not load your data. Please retry.', 500)
    }
  },
}
