const { test } = require('node:test')
const assert = require('node:assert/strict')
const request = require('supertest')
const crypto = require('node:crypto')
const random = () => crypto.randomBytes(32).toString('hex')
Object.assign(process.env, {
  NODE_ENV: 'production',
  JWT_ADMIN_PASSWORD: random(),
  JWT_USER_PASSWORD: random(),
  STRIPE_SECRET_KEY: 'sk_test_' + random(),
  STRIPE_WEBHOOK_SECRET: random(),
  APP_URL: 'https://example.org',
})
const app = require('../index')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const { purchaseModel } = require('../db')

test('Stripe fulfillment checks signature and payment status and uses unique upserts', async (t) => {
  const update = t.mock.method(purchaseModel, 'updateOne', async () => ({}))
  const send = (status, secret = process.env.STRIPE_WEBHOOK_SECRET) => {
    const payload = JSON.stringify({
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'example',
          payment_status: status,
          metadata: { store: 'forma', ids: 'a,b', userId: 'user' },
        },
      },
    })
    const signature = stripe.webhooks.generateTestHeaderString({ payload, secret })
    return request(app)
      .post('/api/v1/stripe/webhook')
      .type('json')
      .set('stripe-signature', signature)
      .send(payload)
  }
  await send('paid', 'bad').expect(400)
  await send('unpaid').expect(200)
  assert.equal(update.mock.callCount(), 0)
  await send('paid').expect(200)
  assert.equal(update.mock.callCount(), 2)
  const [filter, mutation, options] = update.mock.calls[0].arguments
  assert.deepEqual(filter, { userId: 'user', courseId: 'a' })
  assert.equal(mutation.$setOnInsert.method, 'stripe')
  assert.ok(options.upsert)
})
