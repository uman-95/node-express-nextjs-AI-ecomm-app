import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env";
import authRoutes from "./routes/auth.routes";
import {errorHandler} from "./middlewares/error.middleware";

const app = express();

app.use(cors({
    credentials: true,
    origin: env.FRONTEND_URL
}));

app.use(helmet());
app.use(cookieParser());
app.use(express.json());

app.get("/health", function(_req, res) {
    res.json({
        status: "ok",
        service: "e-comm app"
    });
});

app.use("/api/auth", authRoutes);
app.use(errorHandler);

export default app;

