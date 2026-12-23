const { Router } = require('express')
const { authorize } = require('../middleware/auth')
const { purchaseModel } = require('../db')
const { catalog } = require('../utils/catalog')
const { preview } = require('../web/server/catalog.js')
const { checkout, origin } = require('../middleware/config')
const stripe = checkout === 'stripe' ? require('stripe')(process.env.STRIPE_SECRET_KEY) : null
const courseRouter = Router()

courseRouter.get('/preview', async (req, res) => res.json({ courses: (await catalog()).map(preview) }))

async function fulfill(userId, ids, method, paymentId) {
  for (const courseId of ids) {
    await purchaseModel.updateOne(
      { userId, courseId },
      { $setOnInsert: { userId, courseId, method, paymentId } },
      { upsert: true },
    )
  }
}

courseRouter.post('/purchase', authorize('user'), async (req, res) => {
  const ids = req.body?.courseIds ?? [req.body?.courseId]
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 15 || new Set(ids).size !== ids.length) {
    return res.status(400).json({ message: 'Choose between 1 and 15 different courses.' })
  }
  if (ids.some((id) => typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)))
    return res.status(400).json({ message: 'Invalid course.' })
  const courses = await catalog({ ids })
  const items = ids.map((id) => courses.find((c) => String(c._id) === id))
  if (items.some((c) => !c)) return res.status(404).json({ message: 'Course not found.' })
  if (items.some((c) => !c.lessons?.length))
    return res.status(409).json({ message: 'This course has no lessons yet.' })
  const userId = req.person.id
  if (await purchaseModel.exists({ userId, courseId: { $in: ids } }))
    return res.status(409).json({ message: 'You already own a course in this selection.' })
  const paid = items.filter((c) => c.price > 0)
  if (paid.length && checkout === 'disabled')
    return res.status(503).json({ message: 'Paid checkout is unavailable.' })
  if (paid.length && stripe) {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: origin + '/?checkout=success',
      cancel_url: origin + '/?checkout=cancel',
      metadata: { store: 'forma', userId, ids: ids.join(',') },
      line_items: paid.map((course) => ({
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(course.price * 100),
          product_data: { name: course.title },
        },
      })),
    })
    return res.json({ url: session.url })
  }
  await fulfill(userId, ids, paid.length ? 'demo' : 'free')
  res.status(201).json({ message: 'Enrolled successfully.' })
})

async function webhook(req, res) {
  if (!stripe) return res.sendStatus(404)
  let event
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.get('stripe-signature'),
      process.env.STRIPE_WEBHOOK_SECRET,
    )
  } catch {
    return res.sendStatus(400)
  }
  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) {
    const { payment_status, metadata, id } = event.data.object
    if (metadata?.store === 'forma' && payment_status === 'paid') {
      await fulfill(metadata.userId, metadata.ids.split(','), 'stripe', id)
    }
  }
  res.json({ received: true })
}
module.exports = { courseRouter, webhook }
