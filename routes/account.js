const { Router } = require('express')
const { rateLimit } = require('express-rate-limit')
const { accounts, signIn } = require('../middleware/auth')
const { hashPassword, verifyPassword } = require('../utils/password')
const limit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
})
function accountRouter(role) {
  const router = Router()
  const Model = accounts[role]
  router.post(['/signup', '/signin'], limit, async (req, res) => {
    const { email, password, firstName, lastName, invite } = req.body || {}
    if (
      typeof email !== 'string' ||
      email.length > 254 ||
      !/^\S+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ||
      typeof password !== 'string' ||
      !password ||
      password.length > 128
    ) {
      return res.status(400).json({ message: 'Enter a valid email and password.' })
    }
    const address = email.trim().toLowerCase()
    let account
    const signup = req.path === '/signup'
    if (signup) {
      if (role === 'admin' && (!process.env.ADMIN_INVITE || invite !== process.env.ADMIN_INVITE)) {
        return res.status(403).json({ message: 'A valid instructor invite is required.' })
      }
      if (
        password.length < 8 ||
        [firstName, lastName].some((t) => typeof t !== 'string' || !t.trim() || t.length > 60)
      ) {
        return res
          .status(400)
          .json({ message: 'Enter both names and a password of at least 8 characters.' })
      }
      account = await Model.create({
        email: address,
        password: await hashPassword(password),
        firstName,
        lastName,
      })
    } else {
      account = await Model.findOne({ email: address }).select('+password')
      if (!account || !(await verifyPassword(password, account.password))) {
        return res.status(401).json({ message: 'Incorrect email or password.' })
      }
    }
    const token = signIn(res, account, role)
    res.status(signup ? 201 : 200).json({ token })
  })
  return router
}
module.exports = { accountRouter }
