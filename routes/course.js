const {Router} = require("express");
const {courseModel, purchaseModel} = require("../db");
const {userMiddleware} = require("../middleware/user");

const courseRouter = Router();

courseRouter.post("/purchase", userMiddleware, async (req, res) => {
    const {courseId} = req.body;
    const course = await courseModel.findById(courseId);
    if (!course) return res.status(404).json({message: "Course not found"});
    try {
        const purchase = await purchaseModel.create({userId: req.userId, courseId});
        res.status(201).json({message: "Course purchased successfully", purchaseId: purchase._id});
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({message: "Course already purchased"});
        res.status(500).json({message: "Internal server error"});
    }
});

courseRouter.get("/preview", async (req, res) => {
    const courses = await courseModel.find().select("-__v");
    res.json({courses});
});

module.exports = {courseRouter};
