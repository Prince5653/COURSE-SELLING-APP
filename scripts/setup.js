const { randomBytes } = require('node:crypto')
const { existsSync, readFileSync, appendFileSync } = require('node:fs')
const dotenv = require('dotenv')
const file = '.env'
const previous = existsSync(file) ? readFileSync(file, 'utf8') : ''
const values = dotenv.parse(previous)
const needed = {}
if (!values.MONGO_URL) needed.MONGO_URL = 'mongodb://127.0.0.1:27017/course-selling-app'
for (const key of ['JWT_ADMIN_PASSWORD', 'JWT_USER_PASSWORD', 'ADMIN_INVITE']) {
  if (!values[key]) needed[key] = randomBytes(32).toString('base64url')
}
const additions = Object.entries(needed)
if (additions.length) {
  const newLines = additions.map(([key, value]) => key + '=' + value).join('\n')
  appendFileSync(file, (previous && !previous.endsWith('\n') ? '\n' : '') + newLines + '\n', {
    mode: 0o600,
  })
  console.log('Configured ' + Object.keys(needed).join(', ') + ' in .env')
} else {
  console.log('Local environment is already configured.')
}
