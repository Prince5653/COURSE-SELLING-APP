const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const request = require('supertest')
const mongoose = require('mongoose')
const random = () => crypto.randomBytes(32).toString('hex')
Object.assign(process.env, {
  NODE_ENV: 'test',
  JWT_ADMIN_PASSWORD: random(),
  JWT_USER_PASSWORD: random(),
  ADMIN_INVITE: random(),
  STRIPE_SECRET_KEY: '',
  STRIPE_WEBHOOK_SECRET: '',
  APP_URL: '',
})
const app = require('../index')
const url = process.env.TEST_MONGO_URL || 'mongodb://127.0.0.1:27017'
const api = '/api/v1/'
const student = request.agent(app)
const admin = request.agent(app)
const person = { firstName: 'Sky', lastName: 'Adams', email: 'sky@example.org', password: random() }
const course = {
  title: 'Edit me',
  description: 'An original workshop',
  category: 'Design',
  level: 'Beginner',
  price: 19,
  imageUrl: 'https://example.org/photo.jpg',
  lessons: [
    { title: 'First', minutes: 5, body: 'First body' },
    { title: 'Second', minutes: 10, body: 'Second body' },
  ],
}
before(async () => {
  await mongoose.connect(url, {
    dbName: 'forma_test_' + crypto.randomBytes(10).toString('hex'),
    serverSelectionTimeoutMS: 3000,
  })
  await Promise.all(mongoose.modelNames().map((n) => mongoose.model(n).init()))
})
after(async () => {
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
})
test('student login, content gates, enrollment and progress', async () => {
  const {
    body: { courses },
  } = await student.get(api + 'course/preview').expect(200)
  assert.equal(courses.length, 9)
  const courseId = courses[0]._id
  assert.ok(courses[0].lessons[0].body)
  assert.equal(courses[0].lessons[1].body, undefined)
  await student
    .post(api + 'course/purchase')
    .send({ courseId })
    .expect(401)
  await student
    .post(api + 'user/signup')
    .send(person)
    .expect(201)
  await student
    .post(api + 'user/signup')
    .send(person)
    .expect(409)
  await student.post(api + 'user/logout').expect(200)
  await student.get(api + 'user/purchases').expect(401)
  await student
    .post(api + 'user/signin')
    .send({ ...person, password: 'wrong' })
    .expect(401)
  await student
    .post(api + 'user/signin')
    .send(person)
    .expect(200)
  await student
    .post(api + 'admin/course')
    .send(course)
    .expect(401)
  await student
    .post(api + 'course/purchase')
    .send({ courseId: { wrong: true } })
    .expect(400)
  await student
    .post(api + 'course/purchase')
    .send({ courseIds: [courseId, courseId] })
    .expect(400)
  await student
    .put(api + 'user/progress')
    .send({ courseId, completed: [0] })
    .expect(403)
  await student
    .post(api + 'course/purchase')
    .send({ courseIds: [courseId, courses[1]._id] })
    .expect(201)
  await student
    .post(api + 'course/purchase')
    .send({ courseId })
    .expect(409)
  await student
    .put(api + 'user/progress')
    .send({ courseId, completed: [999] })
    .expect(400)
  await student
    .put(api + 'user/progress')
    .send({ courseId, completed: [0, 1] })
    .expect(200)
  const {
    body: { purchases },
  } = await student.get(api + 'user/purchases').expect(200)
  const entry = purchases.find((p) => p.courseId._id === courseId)
  assert.ok(entry.courseId.lessons[1].body)
  assert.deepEqual(entry.completed, [0, 1])
})
test('instructors may only edit their own work, archived content remains available', async () => {
  await admin
    .post(api + 'admin/signup')
    .send(person)
    .expect(403)
  const invite = process.env.ADMIN_INVITE
  await admin
    .post(api + 'admin/signup')
    .send({ ...person, invite })
    .expect(201)
  await admin
    .post(api + 'admin/course')
    .send({ ...course, price: -10 })
    .expect(400)
  const {
    body: { courseId },
  } = await admin
    .post(api + 'admin/course')
    .send(course)
    .expect(201)
  const other = request.agent(app)
  await other
    .post(api + 'admin/signup')
    .send({ ...person, email: 'other@example.com', invite })
    .expect(201)
  const path = api + 'admin/course/' + courseId
  await other.put(path).send(course).expect(404)
  await other.delete(path).expect(404)
  await admin
    .put(path)
    .send({ ...course, creatorId: 'bad', title: 'Updated' })
    .expect(200)
  await student
    .post(api + 'course/purchase')
    .send({ courseId })
    .expect(201)
  await admin.delete(path).expect(200)
  const {
    body: { courses },
  } = await student.get(api + 'course/preview')
  assert.ok(!courses.some((c) => c._id === courseId))
  const {
    body: { purchases },
  } = await student.get(api + 'user/purchases')
  assert.ok(purchases.some((p) => p.courseId.title === 'Updated'))
})
