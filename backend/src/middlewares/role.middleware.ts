import type { Request, Response, NextFunction } from "express";

import type { UserRole } from "../models/user.model.js";
import { AppError } from "../utils/app-error.js";

export function authorizeRoles(...allowedRoles: UserRole[]) {
    return (
        req: Request,
        _res: Response,
        next: NextFunction
    ): void => {
        if (!req.auth) {
            next(new AppError(401, "Authentication required"));
            return;
        }

        if (!allowedRoles.includes(req.auth.role)) {
            next(new AppError(403, "You do not have permission"));
            return;
        }

        next();
    };
}
