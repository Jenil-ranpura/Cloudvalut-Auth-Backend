import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import UserRouter from "./routes/UserRoutes.js";
import db from "./db.js";
import dotenv from "dotenv";
dotenv.config();

let app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());
// Basic request visibility (helpful for emulator/device debugging).
app.use((req, res, next) => {
    console.log(`[req] ${req.method} ${req.url} from ${req.ip}`);
    next();
});

app.use("/", UserRouter);

app.get("/health", (req, res) => {
    res.send({
        status: 200,
        msg: "Health Route"
    })
})

app.listen(process.env.PORT, () => {
    console.log(`Server Started At Port ${process.env.PORT}`);
})