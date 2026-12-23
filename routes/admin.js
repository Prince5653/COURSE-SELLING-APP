const { authorize } = require('../middleware/auth')
const { courseModel } = require('../db')
const { accountRouter } = require('./account')
const { validateCourse } = require('../web/server/catalog.js')
const adminRouter = accountRouter('admin')
adminRouter.use(authorize('admin'))

adminRouter.get('/course/bulk', async (req, res) => {
  const courses = await courseModel
    .find({ creatorId: req.person.id, archived: { $ne: true } })
    .sort('-createdAt')
  res.json({ courses })
})

adminRouter.route('/course').post(save)
adminRouter
  .route('/course/:courseId')
  .put(save)
  .delete(async (req, res) => {
    // Retain content for customers who already own a copy.
    const result = await courseModel.findOneAndUpdate(
      { _id: req.params.courseId, creatorId: req.person.id, archived: { $ne: true } },
      { $set: { archived: true } },
    )
    if (!result) return res.status(404).json({ message: 'Course not found.' })
    res.json({ message: 'Removed from the catalog.' })
  })
async function save(req, res) {
  const data = validateCourse(req.body)
  if (!data)
    return res
      .status(400)
      .json({ message: 'Check course fields, HTTPS cover URL and at least two complete lessons.' })
  const owner = { creatorId: req.person.id }
  const id = req.params.courseId
  const course = id
    ? await courseModel.findOneAndUpdate(
        { ...owner, _id: id, archived: { $ne: true } },
        { $set: data },
        { returnDocument: 'after', runValidators: true },
      )
    : await courseModel.create({ ...data, ...owner, instructor: req.person.name })
  if (!course) return res.status(404).json({ message: 'Course not found.' })
  res.status(id ? 200 : 201).json({ courseId: course.id, course })
}
module.exports = { adminRouter }
