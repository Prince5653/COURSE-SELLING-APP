require("dotenv").config();

const JWT_USER_PASSWORD = process.env.JWT_USER_PASSWORD;
const JWT_ADMIN_PASSWORD = process.env.JWT_ADMIN_PASSWORD;

if (!JWT_USER_PASSWORD || !JWT_ADMIN_PASSWORD) {
    throw new Error("JWT_USER_PASSWORD and JWT_ADMIN_PASSWORD must be configured");
}


module.exports = {
    JWT_USER_PASSWORD,
    JWT_ADMIN_PASSWORD
}