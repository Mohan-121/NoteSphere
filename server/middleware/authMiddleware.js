const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401);
        throw new Error("Not authorized, missing token");
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        res.status(401);
        throw new Error("Not authorized, invalid token");
    }

    const user = await User.findById(decoded.id);
    if (!user) {
        res.status(401);
        throw new Error("Not authorized, user not found");
    }

    req.user = user;
    next();
};

module.exports = { protect };
