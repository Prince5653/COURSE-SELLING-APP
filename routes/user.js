const {Router} = require("express");
const {userModel, purchaseModel} = require("../db");
const jwt = require("jsonwebtoken");
const {JWT_USER_PASSWORD} = require("../middleware/config");
const {userMiddleware} = require("../middleware/user");
const {hashPassword, verifyPassword} = require("../utils/password");

const userRouter = Router();

userRouter.post("/signup", async (req, res) => {
    const {email, password, firstName, lastName} = req.body;
    if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({message: "email, password, firstName and lastName are required"});
    }
    try {
        await userModel.create({email: email.toLowerCase(), password: hashPassword(password), firstName, lastName});
        res.status(201).json({message: "User signed up successfully"});
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({message: "Email is already registered"});
        res.status(500).json({message: "Internal server error"});
    }
});

userRouter.post("/signin", async (req, res) => {
    const {email, password} = req.body;
    const user = await userModel.findOne({email: email?.toLowerCase()});
    if (!user || !verifyPassword(password || "", user.password)) {
        return res.status(401).json({message: "Invalid email or password"});
    }
    res.json({token: jwt.sign({id: user._id}, JWT_USER_PASSWORD)});
});

userRouter.get("/purchases", userMiddleware, async (req, res) => {
    const purchases = await purchaseModel.find({userId: req.userId}).populate("courseId");
    res.json({purchases});
});

module.exports = {userRouter};
