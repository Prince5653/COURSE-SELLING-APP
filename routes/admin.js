const {Router} = require("express");
const {adminModel, courseModel} = require("../db");
const jwt = require("jsonwebtoken");
const {JWT_ADMIN_PASSWORD} = require("../middleware/config");
const {adminMiddleware} = require("../middleware/admin");
const {hashPassword, verifyPassword} = require("../utils/password");

const adminRouter = Router();

adminRouter.post("/signup", async (req, res) => {
    const {email, password, firstName, lastName} = req.body;
    if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({message: "email, password, firstName and lastName are required"});
    }
    try {
        await adminModel.create({email: email.toLowerCase(), password: hashPassword(password), firstName, lastName});
        res.status(201).json({message: "Admin signed up successfully"});
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({message: "Email is already registered"});
        res.status(500).json({message: "Internal server error"});
    }
});

adminRouter.post("/signin", async (req, res) => {
    const {email, password} = req.body;
    const admin = await adminModel.findOne({email: email?.toLowerCase()});
    if (!admin || !verifyPassword(password || "", admin.password)) {
        return res.status(401).json({message: "Invalid email or password"});
    }
    res.json({token: jwt.sign({id: admin._id}, JWT_ADMIN_PASSWORD)});
});

adminRouter.post("/course", adminMiddleware, async (req, res) => {
    const {title, description, imageUrl, price} = req.body;
    if (!title || !description || !imageUrl || price === undefined) {
        return res.status(400).json({message: "title, description, imageUrl and price are required"});
    }
    const course = await courseModel.create({title, description, imageUrl, price, creatorId: req.userId});
    res.status(201).json({message: "Course created successfully", courseId: course._id});
});

adminRouter.put("/course/:courseId", adminMiddleware, async (req, res) => {
    const course = await courseModel.findOneAndUpdate(
        {_id: req.params.courseId, creatorId: req.userId},
        req.body,
        {new: true, runValidators: true}
    );
    if (!course) return res.status(404).json({message: "Course not found"});
    res.json({message: "Course updated successfully", course});
});

adminRouter.delete("/course/:courseId", adminMiddleware, async (req, res) => {
    const course = await courseModel.findOneAndDelete({_id: req.params.courseId, creatorId: req.userId});
    if (!course) return res.status(404).json({message: "Course not found"});
    res.json({message: "Course deleted successfully"});
});

adminRouter.get("/course/bulk", adminMiddleware, async (req, res) => {
    const courses = await courseModel.find({creatorId: req.userId});
    res.json({courses});
});

module.exports = {adminRouter};
