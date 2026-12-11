const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const formatUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
});

const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        res.status(400);
        throw new Error("Name, email, and password are required");
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
        res.status(409);
        throw new Error("An account with this email already exists");
    }

    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
    });

    res.status(201).json({
        user: formatUser(user),
        token: generateToken(user._id),
    });
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400);
        throw new Error("Email and password are required");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
        "+password"
    );
    if (!user || !(await user.comparePassword(password))) {
        res.status(401);
        throw new Error("Invalid email or password");
    }

    res.json({
        user: formatUser(user),
        token: generateToken(user._id),
    });
};

const getMe = async (req, res) => {
    res.json({ user: formatUser(req.user) });
};

const updateProfile = async (req, res) => {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    if (email !== undefined) {
        const normalizedEmail = email.trim().toLowerCase();
        if (normalizedEmail !== user.email) {
            const emailTaken = await User.findOne({ email: normalizedEmail });
            if (emailTaken) {
                res.status(409);
                throw new Error("Email address is already in use");
            }
            user.email = normalizedEmail;
        }
    }

    if (name !== undefined && name.trim()) {
        user.name = name.trim();
    }

    const updatedUser = await user.save();
    res.json({ user: formatUser(updatedUser) });
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    updateProfile,
};
