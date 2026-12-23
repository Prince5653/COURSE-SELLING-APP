require('dotenv').config({ quiet: true })
const path = require('node:path')
const express = require('express')
const helmet = require('helmet')
const mongoose = require('mongoose')
const { userRouter } = require('./routes/user')
const { courseRouter, webhook } = require('./routes/course')
const { adminRouter } = require('./routes/admin')
const app = express()
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'img-src': ["'self'", 'https:', 'data:'],
        'upgrade-insecure-requests': process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
  }),
)
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
app.post('/api/v1/stripe/webhook', express.raw({ type: 'application/json' }), webhook)
app.use(express.json({ limit: '650kb' }))
app.get('/api/health', (_req, res) => {
  const ok = mongoose.connection.readyState === 1
  res.status(ok ? 200 : 503).json({ ok })
})
app.use('/api/v1/user', userRouter)
app.use('/api/v1/admin', adminRouter)
app.use('/api/v1/course', courseRouter)
app.use('/api', (_req, res) => res.status(404).json({ message: 'Route not found.' }))
app.use(express.static(path.join(__dirname, 'web/dist/client')))
app.use((err, _req, res, _next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Already registered. Try signing in.' })
  if (err.name === 'CastError' || err.name === 'ValidationError' || err.status === 400)
    return res.status(400).json({ message: 'Invalid request.' })
  if (err.status === 413) return res.status(413).json({ message: 'Request too large.' })
  console.error('Request failed', err.name)
  res.status(500).json({ message: 'Could not complete your request. Try again.' })
})
if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 8000 })
    .then(async () => {
      await Promise.all(mongoose.modelNames().map((n) => mongoose.model(n).init()))
      const port = process.env.PORT || 3000
      app.listen(port, () => console.log('Forma running at http://localhost:' + port))
    })
    .catch((err) => {
      console.error('Check MONGO_URL and MongoDB availability.', err.name)
      process.exit(1)
    })
}
module.exports = app
