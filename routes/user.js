const { purchaseModel } = require('../db')
const { authorize, identity, cookie } = require('../middleware/auth')
const { checkout } = require('../middleware/config')
const { accountRouter } = require('./account')
const { catalog } = require('../utils/catalog')
const userRouter = accountRouter('user')

userRouter.get('/session', async (req, res) =>
  res.json({ person: await identity(req), checkout, hosted: false }),
)
userRouter.post('/logout', (req, res) => res.clearCookie('forma', cookie).json({ ok: true }))

userRouter.use(authorize('user'))
userRouter.get('/purchases', async (req, res) => {
  const owned = await purchaseModel.find({ userId: req.person.id }).sort('-createdAt').lean()
  const ids = owned.map((p) => String(p.courseId))
  const courses = await catalog({ ids, includeArchived: true })
  const byId = new Map(courses.map((c) => [String(c._id), c]))
  const purchases = owned
    .map((p) => ({
      courseId: byId.get(String(p.courseId)),
      completed: p.completed || [],
    }))
    .filter((p) => p.courseId?.lessons.length)
  res.json({ purchases })
})
userRouter.put('/progress', async (req, res) => {
  const { courseId, completed } = req.body || {}
  if (typeof courseId !== 'string' || !/^[a-f0-9]{24}$/.test(courseId))
    return res.status(400).json({ message: 'Invalid course.' })
  const [course] = await catalog({ ids: [courseId], includeArchived: true })
  if (
    !course ||
    !Array.isArray(completed) ||
    completed.some((n) => !Number.isInteger(n) || n < 0 || n >= course.lessons.length)
  ) {
    return res.status(400).json({ message: 'Invalid lesson selection.' })
  }
  const result = await purchaseModel.updateOne(
    { userId: req.person.id, courseId },
    { $set: { completed: [...new Set(completed)] } },
  )
  if (!result.matchedCount) return res.status(403).json({ message: 'Enroll first.' })
  res.json({ ok: true })
})
module.exports = { userRouter }
