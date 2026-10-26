import { Router } from "express";

import {register, login, me, logout, refresh} from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";
import {requireAuth} from "../middlewares/auth.middleware";

const router = Router();

router.post(
    "/register",
    validate(registerSchema),
    register
);

router.post(
    "/login",
    validate(loginSchema),
    login
);

router.get(
    "/me",
    requireAuth,
    me
);

router.post(
    "/logout",
    requireAuth,
    logout
);

router.post("/refresh", refresh);

export default router;
