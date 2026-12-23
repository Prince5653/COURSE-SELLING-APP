const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const {userRouter} = require("./routes/user");
const {courseRouter} = require("./routes/course");
const {adminRouter} = require("./routes/admin");

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/api/v1/user", userRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/course", courseRouter);

async function main() {
    const configuredUrl = process.env.MONGO_URL;
    const localUrl = "mongodb://127.0.0.1:27017/course-selling-app";

    try {
        await mongoose.connect(configuredUrl, {serverSelectionTimeoutMS: 5000});
    } catch (error) {
        if (!["ENOTFOUND", "ECONNREFUSED"].includes(error.reason?.code) &&
            !["MongoServerSelectionError"].includes(error.name)) {
            throw error;
        }

        console.warn("Configured MongoDB is unavailable; using local MongoDB.");
        await mongoose.connect(localUrl);
    }
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Server is running on port ${port}`));
}

main().catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exitCode = 1;
});

module.exports = app;
