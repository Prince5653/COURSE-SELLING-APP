const { courseModel } = require('../db')
const config = require('../middleware/config')
const { samples } = require('../web/server/catalog.js')

async function catalog({ ids, includeArchived = false } = {}) {
  const query = {}
  if (!includeArchived) query.archived = { $ne: true }
  if (ids) query._id = { $in: ids }
  const courses = await courseModel.find(query).sort('-createdAt').lean()
  // Existing courses created before the lesson editor can still appear in the studio.
  for (const course of courses) {
    course.lessons ??= []
    course.instructor ??= 'Forma Studio'
    course.level ??= 'Beginner'
  }
  if (!config.samples) return courses
  const selected = ids ? samples.filter((c) => ids.includes(c._id)) : samples
  return [...courses, ...selected]
}
module.exports = { catalog }
