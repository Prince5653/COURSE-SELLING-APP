const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const ObjectId = Schema.Types.ObjectId;
const userSchema = new  Schema({
    email:{type: String, unique: true, required: true},
    firstName: {type: String, required: true, trim: true},
    lastName: {type: String, required: true, trim: true},
    password: {type: String, required: true},
}, {timestamps: true});

const adminSchema = new Schema({
     email:{type: String, unique: true, required: true},
    firstName: {type: String, required: true, trim: true},
    lastName: {type: String, required: true, trim: true},
    password: {type: String, required: true},
}, {timestamps: true});

const courseSchema = new Schema({
    title: {type: String, required: true, trim: true},
    description: {type: String, required: true, trim: true},
    price: {type: Number, required: true, min: 0},
    imageUrl: {type: String, required: true, trim: true},
    creatorId: {type: ObjectId, required: true}
}, {timestamps: true});

const purchaseSchema = new Schema({
    userId: {type: ObjectId, required: true},
    courseId: {type: ObjectId, required: true}
}, {timestamps: true});

purchaseSchema.index({userId: 1, courseId: 1}, {unique: true});

const userModel= mongoose.model("User", userSchema)
const adminModel = mongoose.model("Admin", adminSchema)
const courseModel = mongoose.model("Course", courseSchema)
const purchaseModel = mongoose.model("Purchase", purchaseSchema)

module.exports = {
    userModel,
    adminModel,
    courseModel,
    purchaseModel
}