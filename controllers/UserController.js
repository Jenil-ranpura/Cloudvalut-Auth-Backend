import UserModel from "../models/UserModel.js";
import bcrypt from "bcrypt";
import { createToken } from "../utils/jwt.js";

// The API historically accepted the email under a capitalised key, while the
// schema and responses use "email". Accept either spelling so clients written
// against the documented field name are not rejected with a validation error.
const emailFromBody = (body) => body?.Email ?? body?.email;

const validationResponse = (res, error) => {
    if (error.name === "ValidationError") {
        const message = Object.values(error.errors).map((e) => e.message).join(", ");
        return res.status(400).json({ message });
    }
    if (error.code === 11000) {
        return res.status(409).json({ message: "Email already exists" });
    }
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
};

export const signup = async (req, res) => {
    try {
        const { username, password } = req.body;
        const Email = emailFromBody(req.body);

        // Guard explicitly: a missing email would otherwise reach the lookup as
        // an undefined filter and come back as a confusing "already exists".
        if (!Email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const existingUser = await UserModel.findOne({ email: Email });

        if (existingUser) {
            return res.status(409).json({ message: "Email already exists" });
        }

        const user = await UserModel.create({
            username,
            email: Email,
            password
        });

        const token = createToken(user._id);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });

        res.status(201).json({
            message: "Signup successful",
            user: {
                id: user._id,
                username: user.username,
                Email: user.email,
                theme: user.theme
            }
        });
    } catch (error) {
        validationResponse(res, error);
    }
};

export const login = async (req, res) => {
    try {
        const { password } = req.body;
        const Email = emailFromBody(req.body);

        if (!Email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await UserModel.findOne({ email: Email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = createToken(user._id);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });

        res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                username: user.username,
                Email: user.email,
                theme: user.theme
            }
        });
    } catch (error) {
        validationResponse(res, error);
    }
};

export const logout = async (req, res) => {
    res.clearCookie("token");
    res.status(200).json({ message: "Logout successful" });
};

export const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await UserModel.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
        validationResponse(res, error);
    }
};

export const updateToggle = async (req, res) => {
    try {
        const { theme } = req.body;

        if (!["dark", "light"].includes(theme)) {
            return res.status(400).json({ message: "Theme must be dark or light" });
        }

        const user = await UserModel.findByIdAndUpdate(
            req.user.id,
            { theme },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            message: "Theme updated successfully",
            theme: user.theme
        });
    } catch (error) {
        validationResponse(res, error);
    }
};

export const me = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            user: {
                id: user._id,
                username: user.username,
                Email: user.email,
                theme: user.theme,
                storage: user.storage,
                usedStorage: user.usedStorage,
                created_at: user._id.getTimestamp().toISOString()
            }
        });
    } catch (error) {
        validationResponse(res, error);
    }
};
