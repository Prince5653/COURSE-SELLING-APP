const { courseModel } = require('../db')
const config = require('../middleware/config')
const { samples } = require('../web/server/catalog.js')
async function catalog(includeArchived = false) {
  const courses = await courseModel
    .find(includeArchived ? {} : { archived: { $ne: true } })
    .sort('-createdAt')
    .lean()
  return config.samples ? [...courses, ...samples] : courses
}
module.exports = { catalog }
