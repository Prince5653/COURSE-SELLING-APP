const crypto = require('node:crypto')
const scrypt = require('node:util').promisify(crypto.scrypt)

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = await scrypt(password, salt, 64)
  return salt + ':' + hash.toString('hex')
}

async function verifyPassword(password, storedPassword) {
  const [salt, storedHash] = String(storedPassword).split(':')
  if (!salt || !storedHash) return false
  const hash = await scrypt(password, salt, 64)
  const expected = Buffer.from(storedHash, 'hex')
  return hash.length === expected.length && crypto.timingSafeEqual(hash, expected)
}
module.exports = { hashPassword, verifyPassword }
