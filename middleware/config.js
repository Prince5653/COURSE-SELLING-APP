const {
  JWT_ADMIN_PASSWORD: admin,
  JWT_USER_PASSWORD: user,
  NODE_ENV,
  APP_URL,
  STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET,
} = process.env
const production = NODE_ENV === 'production'
if (
  !admin ||
  !user ||
  admin === user ||
  [admin, user].some((k) => k.length < 32 || k.startsWith('replace-with'))
) {
  throw Error('Set two distinct JWT secrets of at least 32 characters in .env')
}
if (STRIPE_SECRET_KEY || STRIPE_WEBHOOK_SECRET) {
  if (
    !STRIPE_SECRET_KEY ||
    !STRIPE_WEBHOOK_SECRET ||
    !APP_URL ||
    new URL(APP_URL).origin !== APP_URL ||
    (production && !APP_URL.startsWith('https://'))
  ) {
    throw Error('Stripe requires both secrets and a valid APP_URL origin')
  }
}
module.exports = {
  keys: { admin, user },
  production,
  origin: APP_URL,
  samples: !STRIPE_SECRET_KEY && (!production || process.env.DEMO_MODE === 'true'),
  checkout: STRIPE_SECRET_KEY
    ? 'stripe'
    : !production || process.env.DEMO_MODE === 'true'
      ? 'demo'
      : 'disabled',
}
