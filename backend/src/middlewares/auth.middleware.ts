import {AppError} from "../utils/app-error";
import type {Request, Response, NextFunction} from "express";
import {verifyAccessToken} from "../utils/jwt";
import {getSession} from "../services/session.service";
import * as userRepository from "../repositories/user.repository";
import type {UserRole} from "../models/user.model";

export async function requireAuth(
    req: Request,
    resp: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            throw new AppError(401, "Authentication required");
        }

        const token = authHeader?.slice("Bearer ".length).trim();
        if (!token) {
            throw new AppError(401, "Authentication required");
        }

        let payload;

        try {
            payload = verifyAccessToken(token);
        } catch {
            throw new AppError(401, "Invalid or expired access token");
        }

        if (typeof payload.sub !== "string" || typeof payload.sessionId !== "string") {
            throw new AppError(401, "Invalid access token payload!");
        }

        const session = await getSession(payload.sessionId);

        if (!session || session.userId !== payload.sub) {
            throw new AppError(401, "Session is invalid or expired");
        }

        const user = await userRepository.findById(payload.sub);
        if (!user) {
            throw new AppError(401, "User Not found!");
        }

        if (!user.isActive) {
            throw new AppError(401, "User Is Deactivated");
        }

        req.auth = {
            userId: user.id,
            sessionId: payload.sessionId,
            role: user.role as UserRole,
            name: user.name,
            email: user.email
        };

        next();

    } catch (error) {
        next(error);
    }

}
