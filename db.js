const mongoose = require('mongoose')
const { Schema } = mongoose
const requiredText = { type: String, required: true, trim: true }
const id = { type: Schema.Types.ObjectId, required: true }
function account() {
  return new Schema(
    {
      email: { ...requiredText, unique: true, lowercase: true },
      firstName: requiredText,
      lastName: requiredText,
      password: { ...requiredText, select: false },
    },
    { timestamps: true },
  )
}
const course = new Schema(
  {
    title: requiredText,
    description: requiredText,
    price: { type: Number, required: true, min: 0 },
    imageUrl: requiredText,
    creatorId: id,
    instructor: String,
    category: String,
    level: String,
    lessons: [{ _id: false, title: requiredText, minutes: Number, body: requiredText }],
    archived: { type: Boolean, default: false },
  },
  { timestamps: true },
)

const purchase = new Schema(
  {
    userId: { ...id, ref: 'User' },
    courseId: { ...id, ref: 'Course' },
    completed: [Number],
    method: String,
    paymentId: String,
  },
  { timestamps: true },
)
purchase.index({ userId: 1, courseId: 1 }, { unique: true })

module.exports = {
  userModel: mongoose.model('User', account()),
  adminModel: mongoose.model('Admin', account()),
  courseModel: mongoose.model('Course', course),
  purchaseModel: mongoose.model('Purchase', purchase),
}
