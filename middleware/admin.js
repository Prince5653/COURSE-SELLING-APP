const jwt = require('jsonwebtoken');
const {JWT_ADMIN_PASSWORD} = require("./config");

function adminMiddleware(req,res,next){
    const token = req.headers.authorization?.replace("Bearer ", "") || req.headers.token;
    if (!token) return res.status(401).json({message: "You are not signed in as admin"});
    try {
        const decoded = jwt.verify(token, JWT_ADMIN_PASSWORD);
        req.userId = decoded.id;
        next();
    } catch {
        res.status(401).json({message: "You are not signed in as admin"});
    }
}
module.exports = {
    adminMiddleware: adminMiddleware
}