const jwt = require('jsonwebtoken');
const {JWT_USER_PASSWORD} = require("./config");
function userMiddleware(req,res,next){
    const token = req.headers.authorization?.replace("Bearer ", "") || req.headers.token;
    if (!token) return res.status(401).json({message: "Unauthorized"});
    try {
        const decoded = jwt.verify(token, JWT_USER_PASSWORD);
        req.userId = decoded.id;
        next();
    } catch {
        res.status(401).json({message: "Unauthorized"});
    }
}
module.exports = {
    userMiddleware: userMiddleware
}