const { test } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const jwt = require('jsonwebtoken')
const request = require('supertest')

Object.assign(process.env, {
  NODE_ENV: 'production',
  DEMO_MODE: 'false',
  JWT_ADMIN_PASSWORD: crypto.randomBytes(32).toString('hex'),
  JWT_USER_PASSWORD: crypto.randomBytes(32).toString('hex'),
  STRIPE_SECRET_KEY: '',
  STRIPE_WEBHOOK_SECRET: '',
})
const app = require('../index')
const { userModel, courseModel, purchaseModel } = require('../db')

test('production without Stripe blocks paid enrollments even when the client supplies a zero price', async (t) => {
  const courseId = 'f12345678901234567890123'
  const token = jwt.sign({ role: 'user', id: 'test' }, process.env.JWT_USER_PASSWORD)
  const course = { _id: courseId, title: 'Test class', price: 99, lessons: [{ title: 'Example' }] }
  t.mock.method(userModel, 'findById', async () => ({ id: 'test' }))
  t.mock.method(courseModel, 'find', () => ({
    sort() {
      return { lean: async () => [course] }
    },
  }))
  t.mock.method(purchaseModel, 'exists', async () => false)
  const update = t.mock.method(purchaseModel, 'updateOne', async () => ({}))
  const catalog = await request(app).get('/api/v1/course/preview').expect(200)
  assert.equal(catalog.body.courses.length, 1)
  const enroll = () =>
    request(app)
      .post('/api/v1/course/purchase')
      .set('Authorization', 'Bearer ' + token)
      .send({ courseId, price: 0 })
  await enroll().expect(503)
  assert.equal(update.mock.callCount(), 0)
  course.price = 0
  await enroll().expect(201)
  assert.equal(update.mock.callCount(), 1)
})
