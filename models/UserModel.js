import mongoose from "mongoose";
import bcrypt from "bcrypt";

let UserSchema = mongoose.Schema({
    username: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email is not a valid email address"]
    },

    password: {
        type: String,
        required: [true, "Password is required"],
        minLength: [8, "Password must be at least 8 characters long"],
        match: [/^(?=.*[A-Za-z])(?=.*\d).+$/, "Password must contain at least one letter and one number"]
    },

    theme: {
        type: String,
        enum: ["dark", "light"],
        default: "light"
    },

    storage: {
        type: Number,
        default: 10 * 1024 * 1024 * 1024
    },

    usedStorage: {
        type: Number,
        default: 0
    },

    preservedStorage: {
        type: Number,
        default: 0
    }
});

UserSchema.pre("save", async function () {
    if (this.isModified('password')) {
        let salt = await bcrypt.genSalt(10);
        let hashed_pass = await bcrypt.hash(this.password, salt);
        this.password = hashed_pass;
    }
})

let UserModel = mongoose.model("User", UserSchema);

export default UserModel;
