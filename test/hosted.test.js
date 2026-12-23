const { test } = require('node:test')
const assert = require('node:assert/strict')
const { DatabaseSync } = require('node:sqlite')
const fs = require('node:fs')
const path = require('node:path')

test('hosted build serves assets, protects content and isolates personal studio and progress records', async () => {
  const worker = (await import('../web/dist/server/index.js')).default
  const db = new DatabaseSync(':memory:')
  const folder = path.join(__dirname, '../web/drizzle')
  for (const name of fs
    .readdirSync(folder)
    .filter((n) => n.endsWith('.sql'))
    .sort()) {
    db.exec(fs.readFileSync(path.join(folder, name), 'utf8'))
  }
  const DB = {
    prepare(sql) {
      return {
        bind(...args) {
          const statement = db.prepare(sql)
          return {
            all: () => ({ results: statement.all(...args) }),
            run: () => ({ meta: statement.run(...args) }),
          }
        },
      }
    },
    batch: (items) => items.map((i) => i.run()),
  }
  const origin = 'https://example.org'
  async function call(route, user, method = 'GET', body, status = 200) {
    const headers = { 'content-type': 'application/json', origin }
    if (user) {
      headers['oai-authenticated-user-id'] = user
      headers['oai-authenticated-user-email'] = user + '@example.org'
    }
    const result = await worker.fetch(
      new Request(origin + '/api/v1/' + route, { headers, method, body: JSON.stringify(body) }),
      { DB },
    )
    assert.equal(result.status, status, route)
    return result.json()
  }
  const html = await worker.fetch(new Request(origin))
  assert.match(await html.text(), /Forma/)
  const image = await worker.fetch(new Request(origin + '/art/glass.webp'))
  assert.equal(image.headers.get('content-type'), 'image/webp')
  const catalog = await call('course/preview')
  assert.equal(catalog.courses.length, 9)
  const courseId = catalog.courses[0]._id
  assert.equal(catalog.courses[0].lessons[1].body, undefined)
  await call('user/purchases', null, 'GET', undefined, 401)
  await call('course/purchase', 'one', 'POST', { courseId }, 201)
  await call('user/progress', 'one', 'PUT', { courseId, completed: [0] })
  await call('user/progress', 'two', 'PUT', { courseId, completed: [0] }, 403)
  const owned = await call('user/purchases', 'one')
  assert.ok(owned.purchases[0].courseId.lessons[1].body)
  assert.deepEqual(owned.purchases[0].completed, [0])
  assert.equal((await call('user/purchases', 'two')).purchases.length, 0)
  const data = {
    ...owned.purchases[0].courseId,
    title: 'Private demo',
    imageUrl: 'https://example.org/img.jpg',
  }
  await call('admin/course', 'one', 'POST', data)
  const custom = (await call('admin/course/bulk', 'one')).courses[0]
  assert.equal((await call('course/preview', 'two')).courses.length, 9)
  assert.equal((await call('admin/course/bulk', 'two')).courses.length, 0)
  await call('admin/course/' + custom._id, 'two', 'DELETE', undefined, 404)
  await call('admin/course/' + custom._id, 'one', 'DELETE')
  db.close()
})
