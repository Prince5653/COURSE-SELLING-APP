const jwt = require('jsonwebtoken')
const { keys, production } = require('./config')
const { adminModel, userModel } = require('../db')

const cookie = { httpOnly: true, secure: production, sameSite: 'lax', path: '/api/v1' }
const accounts = { admin: adminModel, user: userModel }

function signIn(res, account, role) {
  const token = jwt.sign({ id: account.id, role }, keys[role], { expiresIn: '7d', algorithm: 'HS256' })
  res.cookie('forma', token, { ...cookie, maxAge: 7 * 86400000 })
  return token
}
async function identity(req) {
  const token =
    req.headers.authorization?.replace(/^Bearer /i, '') ||
    req.headers.token ||
    req.headers.cookie?.match(/(?:^|;\s*)forma=([^;]+)/)?.[1]
  if (!token) return null
  let data
  for (const role of ['user', 'admin']) {
    try {
      data = jwt.verify(token, keys[role], { algorithms: ['HS256'] })
      if (data.role === role) break
      data = null
    } catch {
      data = null
    }
  }
  if (!data?.role) return null
  const account = await accounts[data.role].findById(data.id)
  if (!account) return null
  return { id: account.id, name: account.firstName + ' ' + account.lastName, role: data.role }
}

function authorize(role) {
  return async (req, res, next) => {
    const person = await identity(req)
    if (!person || person.role !== role)
      return res
        .status(401)
        .json({
          message:
            role === 'admin' ? 'Please sign in as an instructor.' : 'Please sign in as a student.',
        })
    req.person = person
    next()
  }
}
module.exports = { authorize, identity, signIn, cookie, accounts }
