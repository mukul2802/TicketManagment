import { generateAccessToken } from "../../../utils/jwt.js";
import User from "../models/user.js";

const registerUser = async (req, res, next) => {
    try {
        const { name, username, email, password, phone, confirmPassword } = req.body;

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'Passwords do not match',
            });
        }

        const userExists = await User.findOne({
            $or: [{ email }, { phone }]
        });

        if (userExists) {
            return res.status(400).json({
                success: false,
                error: 'User already exists with this email or phone number',
            });
        }

        const user = await User.create({ name, username, email, password, phone })

        const accessToken = generateAccessToken(user._id);

        res.status(201).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    username: user.username,
                    phone: user.phone,
                },
                accessToken,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message,
        });
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');
        console.log("🚀 ~ loginUser ~ user:", user)
        if (!user) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email or password',
            });
        }

        const isMatch = await user.comparePassword(password);
        console.log("🚀 ~ loginUser ~ isMatch:", isMatch)
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email or password',
            });
        }
        const accessToken = generateAccessToken(user._id);

        res.json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    username: user.username,
                    phone: user.phone,
                },
                accessToken
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message,
        });
    }
}

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json({
            success: true,
            data: users,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message,
        });
    }
}

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, username, email, phone } = req.body;

        const user = await User.findByIdAndUpdate(id, { name, username, email, phone }, { new: true });
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
            });
        }

        res.json({
            success: true,
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message,
        });
    }
}

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select('-password');
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
            });
        }

        res.json({
            success: true,
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message,
        });
    }
}

export { registerUser, loginUser, getAllUsers, updateUser, getUserById };