import {Request, Response, NextFunction} from "express";
import * as authService from "../services/auth.service";
import {AppError} from "../utils/app-error";
import {deleteSession} from "../services/session.service";
import {env} from "../config/env";

export async function register(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const user = await authService.register(req.body);
        res.status(200).json({data: user});

    } catch (error) {
        console.log(error);
        next(error);
    }

}

export async function login(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const data = await authService.login(req.body);
        res.cookie("refreshToken", data.refreshToken, {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 1000 * 60 * 60 * 24 * 30
        });

        res.json({
            data: {
                accessToken: data.accessToken,
                user: data.user
            }
        });
    } catch (error) {
        console.log(error);
        next(error);
    }
}

export async function refresh(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (
            typeof refreshToken !== "string" ||
            refreshToken.length === 0
        ) {
            throw new AppError(401, "Refresh token is required");
        }

        const result = await authService.refresh(refreshToken);

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 1000 * 60 * 60 * 24 * 30
        });

        res.json({
            data: {
                accessToken: result.accessToken,
                user: result.user
            }
        });
    } catch (error) {
        next(error);
    }
}

export function me(
    req: Request,
    resp: Response,
    next: NextFunction
): void {
    try {
        const auth = req.auth;
        if (!auth) {
            next(new AppError(401, "Authentication Required!"));
            return;
        }

        resp.status(200).json({
            data: {
                id: auth.userId,
                name: auth.name,
                email: auth.email,
                role: auth.role
            }
        });

    } catch (error) {
        console.error(error);
        next(error);
    }
}

export async function logout(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        if (!req.auth) {
            next(new AppError(401, "Authentication Required"));
            return;
        }

        await deleteSession(req.auth.sessionId);
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        res.json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error(error);
        next(error);
    }
}
