// Must stay first: it aborts on an unsupported Node version before Mongoose is
// loaded, which otherwise fails with an unrelated loader error.
import "./utils/runtime.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import UserRouter from "./routes/UserRoutes.js";
import db from "./db.js";
import dotenv from "dotenv";
dotenv.config();

let app = express();

// Without this, every request behind a proxy carries the proxy's address in
// req.ip, so the IP keyed rate limiters put all users in a single bucket.
app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);

app.use(cors());
app.use(express.json());
app.use(cookieParser());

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
